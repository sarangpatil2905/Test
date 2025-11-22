// backend/src/routes/validate.ts
import { Router, Request, Response } from 'express';
import { getClient, withRetry } from '../db';

const router = Router();

/**
 * POST /api/operations/validate
 * Body: { picking_id: string, user_id?: string }
 *
 * Validates (applies) a draft picking to inventory atomically.
 */
router.post('/validate', async (req: Request, res: Response) => {
  const pickingId: string | undefined = req.body?.picking_id;
  const userId: string | null = req.body?.user_id ?? null;

  if (!pickingId) return res.status(400).json({ ok: false, error: 'missing_picking_id' });

  try {
    await withRetry(async () => {
      const client = await getClient();
      try {
        await client.query('BEGIN');

        // 1. Lock and fetch picking
        const pickingQ = await client.query(
          `SELECT id, reference_no, picking_type, state, partner_id, location_id AS location_src_id, location_dest_id, created_by
           FROM stock_picking WHERE id = $1 FOR UPDATE`,
          [pickingId]
        );
        if (pickingQ.rowCount === 0) {
          await client.query('ROLLBACK');
          client.release();
          throw { status: 404, code: 'picking_not_found' };
        }
        const picking = pickingQ.rows[0];

        if (picking.state === 'done') {
          await client.query('ROLLBACK');
          client.release();
          // idempotent: already validated
          res.json({ ok: true, note: 'already_validated', picking_id: pickingId });
          return;
        }

        // 2. Lock and read moves
        const movesQ = await client.query(
          `SELECT * FROM stock_moves WHERE picking_id = $1 FOR UPDATE`,
          [pickingId]
        );
        const moves = movesQ.rows;
        if (moves.length === 0) {
          await client.query('ROLLBACK');
          client.release();
          throw { status: 400, code: 'no_moves_found' };
        }

        // 3. Loop moves and apply
        const appliedMoves: any[] = [];

        for (const m of moves) {
          const moveId = m.id;
          const productId = m.product_id;
          const qtyDemand = Number(m.qty_demand || 0);
          let qtyDone = Number(m.qty_done || 0);
          const applyQty = qtyDone > 0 ? qtyDone : qtyDemand;
          if (applyQty <= 0) {
            // skip zero moves
            continue;
          }

          // Resolve lot: if move has lot_name (possible in your draft) and no lot_id
          let lotId = m.lot_id ?? null;
          if (!lotId && m.lot_name) {
            const lotName = m.lot_name;
            // create or reuse lot (composite unique name+vendor_id)
            const lotInsert = await client.query(
              `INSERT INTO stock_lots (name, vendor_id, ref, expiry_date, manufacture_date, created_at)
               VALUES ($1, $2, $3, $4, $5, now())
               ON CONFLICT (name, vendor_id)
               DO UPDATE SET expiry_date = EXCLUDED.expiry_date, manufacture_date = EXCLUDED.manufacture_date
               RETURNING id`,
              [lotName, picking.partner_id, lotName, m.expiry_date ?? null, m.manufacture_date ?? null]
            );
            lotId = lotInsert.rows[0].id;
            // persist on move for traceability
            await client.query(`UPDATE stock_moves SET lot_id = $1 WHERE id = $2`, [lotId, moveId]);
          }

          // Determine warehouses and locations
          const locationSrcId = m.location_id ?? picking.location_src_id;
          const locationDestId = m.location_dest_id ?? picking.location_dest_id;

          // For readability: helper to get warehouse id from location
          async function warehouseOfLocation(locationId: string | null) {
            if (!locationId) return null;
            const r = await client.query(`SELECT warehouse_id FROM locations WHERE id = $1 LIMIT 1`, [locationId]);
            return r.rowCount ? r.rows[0].warehouse_id : null;
          }
          const srcWarehouseId = await warehouseOfLocation(locationSrcId);
          const destWarehouseId = await warehouseOfLocation(locationDestId);

          // Branch based on picking_type
          const pType = picking.picking_type;

          if (pType === 'delivery' || pType === 'internal') {
            // LOCK source row(s)
            const srcSel = await client.query(
              `SELECT id, product_id, quantity, reserved, warehouse_id, lot_id
               FROM stock_items
               WHERE product_id = $1 AND location_id = $2 AND COALESCE(lot_id::text, '') = COALESCE($3::text, '')
               FOR UPDATE`,
              [productId, locationSrcId, lotId]
            );

            const srcRow = srcSel.rows[0];
            const available = srcRow ? Number(srcRow.quantity) - Number(srcRow.reserved || 0) : 0;

            if (available < applyQty) {
              await client.query('ROLLBACK');
              client.release();
              throw {
                status: 400,
                code: 'insufficient_stock',
                details: { product_id: productId, location_id: locationSrcId, available, requested: applyQty }
              };
            }

            // Decrement source
            await client.query(`UPDATE stock_items SET quantity = quantity - $1 WHERE id = $2`, [
              applyQty,
              srcRow.id
            ]);

            // Insert negative ledger entry
            await client.query(
              `INSERT INTO stock_ledger
               (product_id, warehouse_id, location_id, lot_id, qty_delta, reference_type, reference_id, created_by, created_at)
               VALUES ($1,$2,$3,$4,$5,'stock_picking',$6,$7, now())`,
              [productId, srcRow.warehouse_id, locationSrcId, lotId, -applyQty, pickingId, userId]
            );
          }

          if (pType === 'receipt' || pType === 'internal') {
            // Upsert destination
            const upsert = await client.query(
              `INSERT INTO stock_items (product_id, warehouse_id, location_id, lot_id, quantity, reserved, created_at)
               VALUES ($1,$2,$3,$4,$5,0, now())
               ON CONFLICT (product_id, location_id, lot_id)
               DO UPDATE SET quantity = stock_items.quantity + EXCLUDED.quantity
               RETURNING id, warehouse_id, quantity`,
              [productId, destWarehouseId, locationDestId, lotId, applyQty]
            );
            const destRow = upsert.rows[0];

            // Insert positive ledger entry
            await client.query(
              `INSERT INTO stock_ledger
               (product_id, warehouse_id, location_id, lot_id, qty_delta, reference_type, reference_id, created_by, created_at)
               VALUES ($1,$2,$3,$4,$5,'stock_picking',$6,$7, now())`,
              [productId, destRow.warehouse_id, locationDestId, lotId, applyQty, pickingId, userId]
            );
          }

          // Mark move done and update qty_done if necessary
          await client.query(
            `UPDATE stock_moves SET state='done', qty_done = GREATEST(COALESCE(qty_done,0), $1) WHERE id = $2`,
            [applyQty, moveId]
          );

          appliedMoves.push({
            move_id: moveId,
            product_id: productId,
            qty: applyQty,
            lot_id: lotId,
            location_src_id: locationSrcId,
            location_dest_id: locationDestId
          });
        } // end for moves

        // finalise picking
        await client.query(
          `UPDATE stock_picking SET state='done', completed_at = now(), created_by = COALESCE(created_by, $1) WHERE id = $2`,
          [userId, pickingId]
        );

        await client.query('COMMIT');

        // release client after commit
        client.release();

        // Respond success
        res.json({ ok: true, picking_id: pickingId, note: 'validated', moves_applied: appliedMoves });
        return;
      } catch (err: any) {
        try {
          await client.query('ROLLBACK');
        } catch (rbErr) {
          // ignore
        }
        client.release();
        // If we threw a structured error above
        if (err && err.status && err.code) {
          // map known errors
          if (err.code === 'insufficient_stock') {
            res.status(400).json({ ok: false, error: 'insufficient_stock', details: err.details });
            return;
          }
          if (err.code === 'no_moves_found') {
            res.status(400).json({ ok: false, error: 'no_moves_found' });
            return;
          }
          if (err.code === 'picking_not_found') {
            res.status(404).json({ ok: false, error: 'picking_not_found' });
            return;
          }
        }
        // fallback
        console.error('validate error', err);
        res.status(500).json({ ok: false, error: 'validation_failed', details: err?.message ?? String(err) });
        return;
      }
    }, 3); // withRetry attempts
  } catch (outerErr: any) {
    // withRetry exhausted or failed
    console.error('validate outer error', outerErr);
    return res.status(500).json({ ok: false, error: 'validation_failed', details: outerErr?.message ?? String(outerErr) });
  }
});

export default router;
