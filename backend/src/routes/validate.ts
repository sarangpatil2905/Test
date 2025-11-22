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

  if (!pickingId) {
    return res.status(400).json({ ok: false, error: 'missing_picking_id' });
  }

  try {
    await withRetry(async () => {
      const client = await getClient();

      try {
        await client.query('BEGIN');

        // 1. Lock picking
        const pickingQ = await client.query(
          `SELECT id, reference_no, picking_type, state, partner_id,
                  location_id AS location_src_id, location_dest_id, created_by
           FROM stock_picking
           WHERE id = $1
           FOR UPDATE`,
          [pickingId]
        );

        if (pickingQ.rowCount === 0) {
          await client.query('ROLLBACK');
          return res.status(404).json({ ok: false, error: 'picking_not_found' });
        }

        const picking = pickingQ.rows[0];

        // Idempotent check
        if (picking.state === 'done') {
          await client.query('ROLLBACK');
          return res.json({
            ok: true,
            note: 'already_validated',
            picking_id: pickingId
          });
        }

        // 2. Lock and load moves
        const movesQ = await client.query(
          `SELECT * FROM stock_moves WHERE picking_id = $1 FOR UPDATE`,
          [pickingId]
        );
        const moves = movesQ.rows;

        if (moves.length === 0) {
          await client.query('ROLLBACK');
          return res.status(400).json({ ok: false, error: 'no_moves_found' });
        }

        const appliedMoves: any[] = [];

        // Helper fn
        async function warehouseOfLocation(locationId: string | null) {
          if (!locationId) return null;
          const r = await client.query(
            `SELECT warehouse_id FROM locations WHERE id = $1 LIMIT 1`,
            [locationId]
          );
          return r.rowCount ? r.rows[0].warehouse_id : null;
        }

        // 3. Apply each move
        for (const m of moves) {
          const moveId = m.id;
          const productId = m.product_id;
          const qtyDemand = Number(m.qty_demand || 0);
          const qtyDone = Number(m.qty_done || 0);
          const applyQty = qtyDone > 0 ? qtyDone : qtyDemand;

          if (applyQty <= 0) continue;

          // LOT HANDLING
          let lotId = m.lot_id ?? null;
          if (!lotId && m.lot_name) {
            const lotName = m.lot_name;

            const lotInsert = await client.query(
              `INSERT INTO stock_lots (name, vendor_id, ref, expiry_date, manufacture_date, created_at)
               VALUES ($1, $2, $3, $4, $5, now())
               ON CONFLICT (name, vendor_id)
               DO UPDATE SET expiry_date = EXCLUDED.expiry_date,
                             manufacture_date = EXCLUDED.manufacture_date
               RETURNING id`,
              [lotName, picking.partner_id, lotName, m.expiry_date ?? null, m.manufacture_date ?? null]
            );

            lotId = lotInsert.rows[0].id;

            await client.query(
              `UPDATE stock_moves SET lot_id = $1 WHERE id = $2`,
              [lotId, moveId]
            );
          }

          const locationSrcId = m.location_id ?? picking.location_src_id;
          const locationDestId = m.location_dest_id ?? picking.location_dest_id;

          const srcWarehouseId = await warehouseOfLocation(locationSrcId);
          const destWarehouseId = await warehouseOfLocation(locationDestId);

          const pType = picking.picking_type;

          // ========================
          //  DELIVERY or INTERNAL → DEBIT SOURCE
          // ========================
          if (pType === 'delivery' || pType === 'internal') {
            const srcSel = await client.query(
              `SELECT id, product_id, quantity, reserved, warehouse_id, lot_id
               FROM stock_items
               WHERE product_id = $1
                 AND location_id = $2
                 AND COALESCE(lot_id::text, '') = COALESCE($3::text, '')
               FOR UPDATE`,
              [productId, locationSrcId, lotId]
            );

            const srcRow = srcSel.rows[0];
            const available = srcRow ? Number(srcRow.quantity) - Number(srcRow.reserved || 0) : 0;

            if (available < applyQty) {
              await client.query('ROLLBACK');
              return res.status(400).json({
                ok: false,
                error: 'insufficient_stock',
                details: { product_id: productId, location_id: locationSrcId, available, requested: applyQty }
              });
            }

            await client.query(
              `UPDATE stock_items
               SET quantity = quantity - $1
               WHERE id = $2`,
              [applyQty, srcRow.id]
            );

            await client.query(
              `INSERT INTO stock_ledger
               (product_id, warehouse_id, location_id, lot_id, qty_delta,
                reference_type, reference_id, created_by, reason, created_at)
               VALUES ($1,$2,$3,$4,$5,'stock_picking',$6,$7,'Internal Transfer - Out', now())`,
              [productId, srcRow.warehouse_id, locationSrcId, lotId, -applyQty, pickingId, userId]
            );
          }

          // ========================
          // RECEIPT or INTERNAL → CREDIT DESTINATION
          // ========================
          if (pType === 'receipt' || pType === 'internal') {
            const upsert = await client.query(
              `INSERT INTO stock_items (product_id, warehouse_id, location_id, lot_id, quantity, reserved, created_at)
               VALUES ($1,$2,$3,$4,$5,0, now())
               ON CONFLICT (product_id, location_id, lot_id)
               DO UPDATE SET quantity = stock_items.quantity + EXCLUDED.quantity
               RETURNING id, warehouse_id, quantity`,
              [productId, destWarehouseId, locationDestId, lotId, applyQty]
            );

            const destRow = upsert.rows[0];

            await client.query(
              `INSERT INTO stock_ledger
               (product_id, warehouse_id, location_id, lot_id, qty_delta,
                reference_type, reference_id, created_by, reason, created_at)
               VALUES ($1,$2,$3,$4,$5,'stock_picking',$6,$7,'Internal Transfer - In', now())`,
              [productId, destRow.warehouse_id, locationDestId, lotId, applyQty, pickingId, userId]
            );
          }

          // Complete move
          await client.query(
            `UPDATE stock_moves
             SET state='done',
                 qty_done = GREATEST(COALESCE(qty_done,0), $1)
             WHERE id = $2`,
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
        }

        // Finish picking
        await client.query(
          `UPDATE stock_picking
           SET state='done',
               completed_at = now(),
               created_by = COALESCE(created_by, $1)
           WHERE id = $2`,
          [userId, pickingId]
        );

        await client.query('COMMIT');

        // ONLY release here (safe)
        client.release();

        return res.json({
          ok: true,
          picking_id: pickingId,
          note: 'validated',
          moves_applied: appliedMoves
        });

      } catch (err: any) {
        try { await client.query('ROLLBACK'); } catch {}
        client.release();  // safe because release happens ONLY on rollback
        throw err;
      }
    }, 3);

  } catch (outerErr: any) {
    console.error('validate outer error', outerErr);
    return res.status(500).json({ ok: false, error: 'validation_failed', details: outerErr?.message });
  }
});

export default router;
