// backend/src/routes/receiptDraft.ts
import { Router, Request, Response } from 'express';
import { getClient } from '../db'; // ensure this exists and exports getClient()
/**
 * POST /api/operations/receipt/draft
 * Body: AI-extracted JSON (see project spec)
 *
 * Behavior:
 *  - resolve or create partner (vendor)
 *  - resolve destination location (default_location_id or warehouse -> first location)
 *  - idempotency: check reference_no + partner_id
 *  - create stock_picking (state = 'draft')
 *  - for each line: resolve/create product, insert stock_move (qty_demand set, qty_done = 0)
 *  - if batch_info provided, create stock_lots and attach to move (if column exists)
 *
 * NOTE: The route intentionally does not apply stock changes (no stock_items/ledger updates).
 */

const router = Router();

// local path to original spec / example doc (dev note: will be transformed to URL in pipeline)
const SOURCE_DOC_PATH = '/mnt/data/StockMaster.pdf';

type AiLineItem = {
  sku?: string | null;
  product_name?: string | null;
  product_id?: string | null;
  quantity: number;
  uom?: string | null;
  unit_price?: number | null;
  currency?: string | null;
  category_name?: string | null;
  batch_info?: {
    lot_number?: string | null;
    expiry_date?: string | null;
    manufacture_date?: string | null;
  } | null;
};

type AiReceipt = {
  receipt_header: {
    vendor_name?: string | null;
    vendor_id?: string | null;
    invoice_reference?: string | null;
    receipt_date?: string | null;
    target_warehouse_id?: string | null;
    default_location_id?: string | null;
  };
  line_items: AiLineItem[];
  meta?: {
    created_by_user_id?: string | null;
    notes?: string | null;
    source_file?: string | null;
  };
};

router.post('/receipt/draft', async (req: Request, res: Response) => {
  const ai: AiReceipt = req.body;
  if (!ai || !ai.receipt_header || !Array.isArray(ai.line_items)) {
    return res.status(400).json({ error: 'invalid_payload' });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // --- 1) Resolve/Create Partner (vendor)
    const vendorName = ai.receipt_header.vendor_name ?? null;
    let partnerId = ai.receipt_header.vendor_id ?? null;

    if (!partnerId && vendorName) {
      const { rows } = await client.query(
        `SELECT id FROM partners WHERE name = $1 LIMIT 1`,
        [vendorName]
      );
      if (rows.length) partnerId = rows[0].id;
      else {
        const ins = await client.query(
          `INSERT INTO partners (name, created_at) VALUES ($1, now()) RETURNING id`,
          [vendorName]
        );
        partnerId = ins.rows[0].id;
      }
    }

    // --- 2) Resolve Destination Location
    let destLocationId = ai.receipt_header.default_location_id ?? null;
    if (!destLocationId && ai.receipt_header.target_warehouse_id) {
      // pick first location in that warehouse (fallback)
      const { rows } = await client.query(
        `SELECT id FROM locations WHERE warehouse_id = $1 LIMIT 1`,
        [ai.receipt_header.target_warehouse_id]
      );
      if (rows.length) destLocationId = rows[0].id;
    }
    if (!destLocationId) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'missing_destination_location' });
    }

    // --- 3) Idempotency: avoid duplicate pickings for same invoice + partner
    const refNo = ai.receipt_header.invoice_reference ?? null;
    if (refNo && partnerId) {
      const { rows } = await client.query(
        `SELECT id FROM stock_picking WHERE reference_no = $1 AND partner_id = $2 LIMIT 1`,
        [refNo, partnerId]
      );
      if (rows.length) {
        await client.query('ROLLBACK');
        return res.status(200).json({ ok: true, note: 'picking_exists', picking_id: rows[0].id });
      }
    }

    // --- 4) Insert stock_picking (draft)
    const createdBy = ai.meta?.created_by_user_id ?? null;
    const scheduledDate = ai.receipt_header.receipt_date ?? null;
    const { rows: pickRows } = await client.query(
      `INSERT INTO stock_picking (reference_no, picking_type, partner_id, location_dest_id, state, created_by, created_at)
       VALUES ($1, 'receipt', $2, $3, 'draft', $4, $5) RETURNING id`,
      [refNo, partnerId, destLocationId, createdBy, scheduledDate ?? 'now()']
    );
    const pickingId = pickRows[0].id;

    // --- 5) Insert moves & optionally create lots
    for (const line of ai.line_items) {
      // 5a: Resolve/create product
      let productId = line.product_id ?? null;
      if (!productId && line.sku) {
        const { rows: pRows } = await client.query(`SELECT id FROM products WHERE sku = $1 LIMIT 1`, [line.sku]);
        if (pRows.length) productId = pRows[0].id;
        else {
          const insertP = await client.query(
            `INSERT INTO products (name, sku, uom, cost_price, created_at)
             VALUES ($1,$2,$3,$4, now()) RETURNING id`,
            [line.product_name ?? line.sku, line.sku ?? null, line.uom ?? null, line.unit_price ?? null]
          );
          productId = insertP.rows[0].id;
        }
      }

      // 5b: Insert stock_move line (draft)
      const { rows: moveRows } = await client.query(
        `INSERT INTO stock_moves (picking_id, product_id, qty_demand, qty_done, price_unit, location_dest_id, state, created_at)
         VALUES ($1,$2,$3,0,$4,$5,'draft', now()) RETURNING id`,
        [pickingId, productId, line.quantity, line.unit_price ?? null, destLocationId]
      );
      const moveId = moveRows[0].id;

      // 5c: If batch_info present, create lot and attach to move if stock_moves.lot_id exists
      if (line.batch_info?.lot_number) {
  const lotName = line.batch_info.lot_number;

  const { rows: lotRows } = await client.query(
    `INSERT INTO stock_lots (
        name,
        vendor_id,
        ref,
        expiry_date,
        manufacture_date,
        created_at
     )
     VALUES ($1, $2, $3, $4, $5, now())
     ON CONFLICT (name, vendor_id)
     DO UPDATE SET
        expiry_date = EXCLUDED.expiry_date,
        manufacture_date = EXCLUDED.manufacture_date
     RETURNING id`,
    [
      lotName,                           // $1 name
      partnerId,                         // $2 vendor_id
      lotName,                           // $3 ref
      line.batch_info.expiry_date ?? null,         // $4
      line.batch_info.manufacture_date ?? null     // $5
    ]
  );

  const lotId = lotRows[0].id;

  // Attach lot to move if the column exists
  const colCheck = await client.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_name='stock_moves' AND column_name='lot_id' LIMIT 1`
  );
  if (colCheck.rows.length) {
    await client.query(
      `UPDATE stock_moves SET lot_id = $1 WHERE id = $2`,
      [lotId, moveId]
    );
  }
}

    }

    await client.query('COMMIT');

    // Return the created draft picking id and echo transformed meta (including source doc path)
    return res.status(201).json({
      ok: true,
      picking_id: pickingId,
      note: 'draft_created',
      source_document_url: ai.meta?.source_file ?? SOURCE_DOC_PATH
    });
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error('receipt.draft error', err);
    return res.status(500).json({ error: 'server_error', details: err.message });
  } finally {
    client.release();
  }
});

export default router;
