// backend/src/routes/internalTransfer.ts
import { Router, Request, Response } from 'express';
import { getClient } from '../db';

const router = Router();

/**
 * POST /api/operations/internal/draft
 *
 * Body shape:
 * {
 *   "operation_header": {
 *     "reference_no": "INT/2025/001",        // optional but recommended
 *     "warehouse_id": "...",                 // optional - derived from locations if missing
 *     "location_src_id": "...",              // REQUIRED
 *     "location_dest_id": "...",             // REQUIRED
 *     "scheduled_date": "2025-11-22T10:00:00Z"
 *   },
 *   "items": [
 *     {
 *       "product_id": "uuid",                // preferred
 *       "sku": "SR-20",                      // fallback (optional)
 *       "product_name": "Steel Rod 20mm",   // fallback (optional)
 *       "lot_id": "uuid",                    // REQUIRED if lots are used; otherwise supply batch_info
 *       "qty": 50,
 *       "uom": "kg"
 *     }
 *   ],
 *   "meta": { "user_id": "..." }
 * }
 *
 * Behavior:
 *  - validates required fields (location_src_id, location_dest_id, items)
 *  - resolves/creates product rows if product_id missing (using sku/product_name)
 *  - ensures each item has lot_id OR rejects (lot mandatory for internal transfers)
 *  - inserts stock_picking (state = 'draft', picking_type = 'internal')
 *  - inserts stock_moves per item (qty_demand set, qty_done = 0)
 *  - DOES NOT touch stock_items or ledger (that happens in validate)
 */

router.post('/internal/draft', async (req: Request, res: Response) => {
  const body = req.body;
  if (!body || !body.operation_header || !Array.isArray(body.items)) {
    return res.status(400).json({ error: 'invalid_payload' });
  }

  const header = body.operation_header;
  const items = body.items;
  const meta = body.meta ?? {};

  // required header fields
  const srcLocationId: string | null = header.location_src_id ?? null;
  const destLocationId: string | null = header.location_dest_id ?? null;
  const referenceNo: string | null = header.reference_no ?? null;
  const scheduledDate: string | null = header.scheduled_date ?? null;
  const createdBy: string | null = meta.user_id ?? null;

  if (!srcLocationId || !destLocationId) {
    return res.status(400).json({ error: 'missing_locations', details: 'location_src_id and location_dest_id are required' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'no_items', details: 'At least one line item is required' });
  }

  // For internal transfers we require lot_id (strict). Validate items for mandatory lot.
  for (const it of items) {
    // Accept lot_id OR explicit batch_info with lot_number (but prefer lot_id)
    if (!it.lot_id && !(it.batch_info && it.batch_info.lot_number)) {
      return res.status(400).json({
        error: 'missing_lot',
        details: 'Each transfer line must provide a lot_id or batch_info.lot_number for internal transfers'
      });
    }
    if (!it.qty || Number(it.qty) <= 0) {
      return res.status(400).json({ error: 'invalid_qty', details: 'qty must be a positive number' });
    }
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Validate source and dest locations exist
    const locCheck = await client.query(
      `SELECT id, warehouse_id FROM locations WHERE id = ANY($1::uuid[])`,
      [[srcLocationId, destLocationId]]
    );
    if ((locCheck.rowCount ?? 0) < 2) {
      // Try to be specific
      const found = locCheck.rows.map((r: any) => r.id);
      const missing = [];
      if (!found.includes(srcLocationId)) missing.push({ which: 'source', id: srcLocationId });
      if (!found.includes(destLocationId)) missing.push({ which: 'destination', id: destLocationId });
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'location_not_found', details: missing });
    }

    // Idempotency: if reference_no provided, avoid duplicate internal pickings with same ref + src+dest
    if (referenceNo) {
      const sameQ = await client.query(
        `SELECT id FROM stock_picking WHERE reference_no = $1 AND picking_type = 'internal' AND location_id = $2 AND location_dest_id = $3 LIMIT 1`,
        [referenceNo, srcLocationId, destLocationId]
      );
      if (sameQ.rowCount) {
        await client.query('ROLLBACK');
        return res.status(200).json({ ok: true, note: 'picking_exists', picking_id: sameQ.rows[0].id });
      }
    }

    // Insert picking (draft)
    const { rows: pickRows } = await client.query(
      `INSERT INTO stock_picking (reference_no, picking_type, partner_id, location_id, location_dest_id, state, created_by, created_at)
       VALUES ($1, 'internal', NULL, $2, $3, 'draft', $4, $5)
       RETURNING id`,
      [referenceNo, srcLocationId, destLocationId, createdBy, scheduledDate ?? new Date().toISOString()]
    );

    const pickingId = pickRows[0].id;

    // Insert moves
    for (const line of items) {
      // Resolve or create product if product_id missing
      let productId = line.product_id ?? null;
      if (!productId) {
        if (line.sku) {
          const pQ = await client.query(`SELECT id FROM products WHERE sku = $1 LIMIT 1`, [line.sku]);
          if (pQ.rowCount) productId = pQ.rows[0].id;
        }
        if (!productId) {
          // create placeholder product
          const insP = await client.query(
            `INSERT INTO products (name, sku, uom, cost_price, created_at)
             VALUES ($1, $2, $3, $4, now()) RETURNING id`,
            [line.product_name ?? line.sku ?? 'Unknown product', line.sku ?? null, line.uom ?? null, line.unit_price ?? null]
          );
          productId = insP.rows[0].id;
        }
      }

      // Create or validate lot:
      let lotId = line.lot_id ?? null;
      if (!lotId && line.batch_info && line.batch_info.lot_number) {
        const lotName = line.batch_info.lot_number;
        const lotInsert = await client.query(
          `INSERT INTO stock_lots (name, vendor_id, ref, expiry_date, manufacture_date, created_at)
           VALUES ($1, NULL, $2, $3, $4, now())
           ON CONFLICT (name, vendor_id)
           DO UPDATE SET expiry_date = EXCLUDED.expiry_date, manufacture_date = EXCLUDED.manufacture_date
           RETURNING id`,
          [lotName, lotName, line.batch_info.expiry_date ?? null, line.batch_info.manufacture_date ?? null]
        );
        lotId = lotInsert.rows[0].id;
      } else if (lotId) {
        // verify lot exists
        const lq = await client.query(`SELECT id FROM stock_lots WHERE id = $1 LIMIT 1`, [lotId]);
        if (lq.rowCount === 0) {
          await client.query('ROLLBACK');
          return res.status(400).json({ error: 'lot_not_found', details: { lot_id: lotId } });
        }
      }

      // Insert move (draft)
      await client.query(
        `INSERT INTO stock_moves (picking_id, product_id, qty_demand, qty_done, price_unit, location_id, location_dest_id, lot_id, state, created_at)
         VALUES ($1,$2,$3,0,$4,$5,$6,$7,'draft', now())`,
        [pickingId, productId, line.qty, line.unit_price ?? null, srcLocationId, destLocationId, lotId]
      );
    }

    await client.query('COMMIT');

    return res.status(201).json({
      ok: true,
      picking_id: pickingId,
      note: 'internal_draft_created',
      source_document_url: meta.source_file ?? '/mnt/data/StockMaster.pdf' // local path for traceability
    });
  } catch (err: any) {
    try {
      await client.query('ROLLBACK');
    } catch (_) {
      // ignore
    }
    console.error('internal.draft error', err);
    return res.status(500).json({ error: 'server_error', details: err?.message ?? String(err) });
  } finally {
    client.release();
  }
});

export default router;
