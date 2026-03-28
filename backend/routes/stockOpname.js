import express from 'express';
import pool from '../database.js';
import { parsePagination, paginatedResponse } from '../paginate.js';

const router = express.Router();

// Get stock opname sessions with pagination and search
router.get('/sessions', async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(sos.session_name ILIKE $${paramIndex} OR wz.name ILIKE $${paramIndex} OR sos.started_by ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT sos.id) FROM stock_opname_sessions sos LEFT JOIN warehouse_zones wz ON sos.zone_id = wz.id ${whereClause}`, params
    );
    const total = countResult.rows[0].count;

    const result = await pool.query(`
      SELECT
        sos.*,
        wz.name as zone_name,
        COALESCE(COUNT(DISTINCT soi.id), 0) as items_count,
        COALESCE(SUM(CASE WHEN soi.variance != 0 THEN 1 ELSE 0 END), 0) as variance_items
      FROM stock_opname_sessions sos
      LEFT JOIN warehouse_zones wz ON sos.zone_id = wz.id
      LEFT JOIN stock_opname_items soi ON soi.session_id = sos.id
      ${whereClause}
      GROUP BY sos.id, wz.name
      ORDER BY sos.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    res.json(paginatedResponse(result.rows, total, page, limit));
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Create new stock opname session
router.post('/sessions', async (req, res) => {
  const client = await pool.connect();
  try {
    const { session_name, zone_id, started_by, notes } = req.body;

    await client.query('BEGIN');

    // Create session
    const sessionResult = await client.query(
      `INSERT INTO stock_opname_sessions (session_name, zone_id, status, started_by, notes)
       VALUES ($1, $2, 'draft', $3, $4) RETURNING *`,
      [session_name, zone_id, started_by, notes]
    );

    const session = sessionResult.rows[0];

    // Auto-populate items from products in the zone
    let productQuery = 'SELECT id, quantity FROM products WHERE 1=1';
    const params = [];

    if (zone_id) {
      productQuery += ' AND zone_id = $1';
      params.push(zone_id);
    }

    const productsResult = await client.query(productQuery, params);

    // Insert stock opname items
    for (const product of productsResult.rows) {
      await client.query(
        `INSERT INTO stock_opname_items (session_id, product_id, expected_quantity)
         VALUES ($1, $2, $3)`,
        [session.id, product.id, product.quantity]
      );
    }

    // Update session with total items
    await client.query(
      `UPDATE stock_opname_sessions SET total_items_counted = $1 WHERE id = $2`,
      [productsResult.rows.length, session.id]
    );

    await client.query('COMMIT');

    res.json(session);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  } finally {
    client.release();
  }
});

// Get session details with items
router.get('/sessions/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const itemsResult = await pool.query(`
      SELECT
        soi.*,
        p.sku,
        p.name as product_name,
        p.quantity as current_quantity,
        c.name as category_name,
        wz.name as zone_name
      FROM stock_opname_items soi
      JOIN products p ON soi.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN warehouse_zones wz ON p.zone_id = wz.id
      WHERE soi.session_id = $1
      ORDER BY
        SPLIT_PART(p.sku, '-', 3),
        LPAD(REGEXP_REPLACE(SPLIT_PART(p.sku, '-', 1), '^0+', ''), 4, '0'),
        p.sku
    `, [id]);

    res.json(itemsResult.rows);
  } catch (error) {
    console.error('Error fetching session items:', error);
    res.status(500).json({ error: 'Failed to fetch session items' });
  }
});

// Update actual count for an item
router.put('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { actual_quantity, counted_by, notes } = req.body;

    const itemResult = await pool.query(
      'SELECT expected_quantity FROM stock_opname_items WHERE id = $1',
      [id]
    );

    if (itemResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item opname tidak ditemukan' });
    }

    const variance = actual_quantity - itemResult.rows[0].expected_quantity;

    const result = await pool.query(
      `UPDATE stock_opname_items
       SET actual_quantity = $1, variance = $2, counted_by = $3,
           counted_at = NOW(), notes = $4, updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [actual_quantity, variance, counted_by, notes, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating item count:', error);
    res.status(500).json({ error: 'Failed to update item count' });
  }
});

// Complete session and reconcile stock
router.post('/sessions/:id/complete', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { auto_reconcile } = req.body;

    await client.query('BEGIN');

    // Check session is not already completed
    const sessionCheck = await client.query(
      'SELECT status FROM stock_opname_sessions WHERE id = $1 FOR UPDATE',
      [id]
    );
    if (sessionCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Session tidak ditemukan' });
    }
    if (sessionCheck.rows[0].status === 'completed') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Session sudah selesai' });
    }

    // Get all items with variances
    const itemsResult = await client.query(
      `SELECT * FROM stock_opname_items
       WHERE session_id = $1 AND actual_quantity IS NOT NULL`,
      [id]
    );

    if (auto_reconcile) {
      // Update product quantities to match actual counts (with row locking)
      for (const item of itemsResult.rows) {
        if (item.variance !== 0) {
          // Lock and update product quantity
          await client.query(
            'UPDATE products SET quantity = $1, updated_at = NOW() WHERE id = $2',
            [item.actual_quantity, item.product_id]
          );

          // Create stock movement record
          await client.query(
            `INSERT INTO stock_movements
             (product_id, type, quantity, reference, notes, created_at)
             VALUES ($1, $2, $3, $4, $5, NOW())`,
            [
              item.product_id,
              item.variance > 0 ? 'inbound' : 'outbound',
              Math.abs(item.variance),
              `Opname Session #${id}`,
              'Stock Opname Adjustment'
            ]
          );

          // Mark as reconciled
          await client.query(
            'UPDATE stock_opname_items SET reconciled = TRUE WHERE id = $1',
            [item.id]
          );
        }
      }
    }

    // Mark session as completed
    const varianceCount = itemsResult.rows.filter(i => i.variance !== 0).length;
    await client.query(
      `UPDATE stock_opname_sessions
       SET status = 'completed', completed_at = NOW(),
           variance_count = $1, updated_at = NOW()
       WHERE id = $2`,
      [varianceCount, id]
    );

    await client.query('COMMIT');

    res.json({ success: true, variance_count: varianceCount });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error completing session:', error);
    res.status(500).json({ error: 'Failed to complete session' });
  } finally {
    client.release();
  }
});

// Delete session
router.delete('/sessions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM stock_opname_sessions WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting session:', error);
    res.status(500).json({ error: 'Failed to delete session' });
  }
});

export default router;
