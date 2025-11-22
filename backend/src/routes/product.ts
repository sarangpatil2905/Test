import { Router, Request, Response } from 'express';
import { getClient } from '../db';

const router = Router();

/* ============================================================
   CONTROLLERS
   ============================================================ */

/**
 * GET /api/products
 * Query Params: search, sku, category_id, warehouse_id
 */
const getProducts = async (req: Request, res: Response) => {
  const { search, sku, category_id, warehouse_id } = req.query;
  
  const client = await getClient();
  try {
    let query = `
      SELECT 
        p.id,
        p.name,
        p.sku,
        p.category_id,
        p.uom,
        p.cost_price,
        p.sales_price,
        p.created_at,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    let paramCount = 0;

    if (search) {
      paramCount++;
      query += ` AND (p.name ILIKE $${paramCount} OR p.sku ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    if (sku) {
      paramCount++;
      query += ` AND p.sku = $${paramCount}`;
      params.push(sku);
    }

    if (category_id) {
      paramCount++;
      query += ` AND p.category_id = $${paramCount}`;
      params.push(category_id);
    }

    query += ` ORDER BY p.name ASC`;

    const { rows: products } = await client.query(query, params);

    // Include stock if warehouse_id provided
    if (warehouse_id) {
      const productIds = products.map((p: any) => p.id);

      if (productIds.length > 0) {
        const placeholders = productIds.map((_, i) => `$${i + 1}`).join(',');
        const stockQuery = `
          SELECT 
            product_id,
            SUM(quantity) as total_quantity,
            SUM(reserved) as total_reserved,
            SUM(quantity) - SUM(reserved) as available
          FROM stock_items
          WHERE warehouse_id = $${productIds.length + 1}
            AND product_id IN (${placeholders})
          GROUP BY product_id
        `;
        const stockParams = [...productIds, warehouse_id];

        const { rows: stockRows } = await client.query(stockQuery, stockParams);

        const stockMap = new Map(stockRows.map((s: any) => [s.product_id, s]));

        products.forEach((p: any) => {
          const s = stockMap.get(p.id);
          p.stock = s
            ? {
                total_quantity: +s.total_quantity,
                total_reserved: +s.total_reserved,
                available: +s.available
              }
            : {
                total_quantity: 0,
                total_reserved: 0,
                available: 0
              };
        });
      }
    }

    res.json(products);
  } catch (error: any) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products', details: error.message });
  } finally {
    client.release();
  }
};


/**
 * GET /api/products/:id
 */
const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { warehouse_id } = req.query;

  const client = await getClient();
  try {
    const { rows } = await client.query(
      `SELECT 
        p.id, p.name, p.sku, p.category_id, p.uom,
        p.cost_price, p.sales_price, p.created_at,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = rows[0];

    if (warehouse_id) {
      const { rows: stockRows } = await client.query(
        `SELECT 
          location_id, lot_id, quantity, reserved,
          l.name as lot_name,
          loc.name as location_name
        FROM stock_items si
        LEFT JOIN stock_lots l ON si.lot_id = l.id
        LEFT JOIN locations loc ON si.location_id = loc.id
        WHERE si.product_id = $1 AND si.warehouse_id = $2 AND quantity > 0
        ORDER BY loc.name, l.name`,
        [id, warehouse_id]
      );

      product.stock_items = stockRows.map((row: any) => ({
        location_id: row.location_id,
        location_name: row.location_name,
        lot_id: row.lot_id,
        lot_name: row.lot_name,
        quantity: +row.quantity,
        reserved: +row.reserved,
        available: +row.quantity - +row.reserved
      }));

      const totals = stockRows.reduce(
        (acc, r) => ({
          total_quantity: acc.total_quantity + +r.quantity,
          total_reserved: acc.total_reserved + +r.reserved
        }),
        { total_quantity: 0, total_reserved: 0 }
      );

      product.stock = {
        ...totals,
        available: totals.total_quantity - totals.total_reserved
      };
    }

    res.json(product);
  } catch (error: any) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch product', details: error.message });
  } finally {
    client.release();
  }
};


/**
 * POST /api/products
 */
const createProduct = async (req: Request, res: Response) => {
  const { name, sku, category_id, uom, cost_price, sales_price } = req.body;
  if (!name) return res.status(400).json({ error: 'Product name is required' });

  const client = await getClient();
  try {
    await client.query('BEGIN');

    if (sku) {
      const { rows: existing } = await client.query(
        'SELECT id FROM products WHERE sku = $1',
        [sku]
      );
      if (existing.length > 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Product with this SKU already exists' });
      }
    }

    const { rows } = await client.query(
      `INSERT INTO products (name, sku, category_id, uom, cost_price, sales_price, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, now())
       RETURNING *`,
      [name, sku || null, category_id || null, uom || 'units', cost_price || null, sales_price || null]
    );

    await client.query('COMMIT');
    res.status(201).json({ ok: true, product: rows[0] });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product', details: error.message });
  } finally {
    client.release();
  }
};


/**
 * PUT /api/products/:id
 */
const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, sku, category_id, uom, cost_price, sales_price } = req.body;

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const { rows: existing } = await client.query(
      'SELECT id, sku FROM products WHERE id = $1',
      [id]
    );
    if (!existing.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Product not found' });
    }

    if (sku && sku !== existing[0].sku) {
      const { rows: dup } = await client.query(
        'SELECT id FROM products WHERE sku = $1 AND id != $2',
        [sku, id]
      );
      if (dup.length) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Another product with this SKU exists' });
      }
    }

    const updates: string[] = [];
    const params: any[] = [];
    let i = 0;

    const pushField = (field: string, value: any) => {
      i++;
      updates.push(`${field} = $${i}`);
      params.push(value);
    };

    if (name !== undefined) pushField('name', name);
    if (sku !== undefined) pushField('sku', sku || null);
    if (category_id !== undefined) pushField('category_id', category_id || null);
    if (uom !== undefined) pushField('uom', uom);
    if (cost_price !== undefined) pushField('cost_price', cost_price);
    if (sales_price !== undefined) pushField('sales_price', sales_price);

    if (!updates.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'No fields to update' });
    }

    i++;
    params.push(id);

    const { rows } = await client.query(
      `UPDATE products SET ${updates.join(', ')} WHERE id = $${i} RETURNING *`,
      params
    );

    await client.query('COMMIT');
    res.json({ ok: true, product: rows[0] });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product', details: error.message });
  } finally {
    client.release();
  }
};


/**
 * DELETE /api/products/:id
 */
const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    const { rows: stock } = await client.query(
      'SELECT COUNT(*) AS count FROM stock_items WHERE product_id = $1 AND quantity > 0',
      [id]
    );

    if (+stock[0].count > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'Cannot delete product with existing stock. Please remove stock first.'
      });
    }

    const { rows: existing } = await client.query(
      'SELECT id FROM products WHERE id = $1',
      [id]
    );
    if (!existing.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Product not found' });
    }

    await client.query('DELETE FROM products WHERE id = $1', [id]);

    await client.query('COMMIT');
    res.json({ ok: true, message: 'Product deleted successfully' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product', details: error.message });
  } finally {
    client.release();
  }
};


/* ============================================================
   ROUTES
   ============================================================ */

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
