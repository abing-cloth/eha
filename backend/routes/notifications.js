import express from 'express';
import pool from '../database.js';
import { sendTelegramNotification } from '../telegram.js';

const router = express.Router();

// Get notifications (latest first)
router.get('/', async (req, res) => {
  try {
    const { unread_only } = req.query;
    const safeLimit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    let query = `
      SELECT * FROM notifications
      ${unread_only === 'true' ? 'WHERE is_read = FALSE' : ''}
      ORDER BY created_at DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [safeLimit]);

    const countResult = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE is_read = FALSE'
    );

    res.json({
      notifications: result.rows,
      unread_count: Number.parseInt(countResult.rows[0].count)
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark single notification as read
router.put('/:id/read', async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Mark all notifications as read
router.put('/read-all', async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE');
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

// Generate notifications (called periodically or on events)
router.post('/generate', async (req, res) => {
  try {
    const created = [];

    // 1. Low stock alerts — products below min_stock that don't already have a recent unread notification
    const lowStockProducts = await pool.query(`
      SELECT p.id, p.name, p.sku, p.quantity, p.min_stock
      FROM products p
      WHERE p.quantity <= p.min_stock
        AND p.id NOT IN (
          SELECT reference_id FROM notifications
          WHERE type = 'low_stock' AND is_read = FALSE AND reference_id IS NOT NULL
        )
    `);

    for (const product of lowStockProducts.rows) {
      await pool.query(
        `INSERT INTO notifications (type, title, message, reference_id)
         VALUES ('low_stock', $1, $2, $3)`,
        [
          'Stok Rendah: ' + product.name,
          `${product.sku} — sisa ${product.quantity} unit (minimum: ${product.min_stock})`,
          product.id
        ]
      );
      created.push({ type: 'low_stock', product: product.name });
      sendTelegramNotification('low_stock', 'Stok Rendah: ' + product.name, `${product.sku} — sisa ${product.quantity} unit (min: ${product.min_stock})`);
    }

    // 2. Recent stock movements (last 5 minutes) without notification
    const recentMovements = await pool.query(`
      SELECT sm.id, sm.type, sm.quantity, sm.created_at, p.name as product_name, p.sku
      FROM stock_movements sm
      JOIN products p ON sm.product_id = p.id
      WHERE sm.created_at > NOW() - INTERVAL '5 minutes'
        AND sm.id NOT IN (
          SELECT reference_id FROM notifications
          WHERE type IN ('stock_in', 'stock_out') AND reference_id IS NOT NULL
        )
      ORDER BY sm.created_at DESC
    `);

    for (const mov of recentMovements.rows) {
      const notifType = mov.type === 'inbound' ? 'stock_in' : 'stock_out';
      const label = mov.type === 'inbound' ? 'Stok Masuk' : 'Stok Keluar';
      await pool.query(
        `INSERT INTO notifications (type, title, message, reference_id)
         VALUES ($1, $2, $3, $4)`,
        [
          notifType,
          `${label}: ${mov.product_name}`,
          `${mov.sku} — ${mov.quantity} unit`,
          mov.id
        ]
      );
      created.push({ type: notifType, product: mov.product_name });
      sendTelegramNotification(notifType, `${label}: ${mov.product_name}`, `${mov.sku} — ${mov.quantity} unit`);
    }

    // 3. Recent sales (last 5 minutes) without notification
    const recentSales = await pool.query(`
      SELECT s.id, s.customer_name, s.total_amount, s.source, s.created_at
      FROM sales s
      WHERE s.created_at > NOW() - INTERVAL '5 minutes'
        AND s.id NOT IN (
          SELECT reference_id FROM notifications
          WHERE type = 'sale' AND reference_id IS NOT NULL
        )
      ORDER BY s.created_at DESC
    `);

    for (const sale of recentSales.rows) {
      await pool.query(
        `INSERT INTO notifications (type, title, message, reference_id)
         VALUES ('sale', $1, $2, $3)`,
        [
          'Penjualan Baru' + (sale.source ? ` (${sale.source})` : ''),
          `${sale.customer_name || 'Walk-in'} — Rp ${Number(sale.total_amount).toLocaleString('id-ID')}`,
          sale.id
        ]
      );
      created.push({ type: 'sale', customer: sale.customer_name });
      sendTelegramNotification('sale', 'Penjualan Baru' + (sale.source ? ` (${sale.source})` : ''), `${sale.customer_name || 'Walk-in'} — Rp ${Number(sale.total_amount).toLocaleString('id-ID')}`);
    }

    // 4. Stock opname sessions started/completed recently
    const recentOpname = await pool.query(`
      SELECT s.id, s.session_name, s.status, s.updated_at
      FROM stock_opname_sessions s
      WHERE s.updated_at > NOW() - INTERVAL '5 minutes'
        AND s.id NOT IN (
          SELECT reference_id FROM notifications
          WHERE type = 'opname' AND reference_id IS NOT NULL
        )
      ORDER BY s.updated_at DESC
    `);

    for (const opname of recentOpname.rows) {
      const statusLabel = opname.status === 'completed' ? 'Selesai' : 'Dimulai';
      await pool.query(
        `INSERT INTO notifications (type, title, message, reference_id)
         VALUES ('opname', $1, $2, $3)`,
        [
          `Stock Opname ${statusLabel}`,
          opname.session_name,
          opname.id
        ]
      );
      created.push({ type: 'opname', session: opname.session_name });
      sendTelegramNotification('opname', `Stock Opname ${statusLabel}`, opname.session_name);
    }

    res.json({ created: created.length, details: created });
  } catch (error) {
    console.error('Error generating notifications:', error);
    res.status(500).json({ error: 'Failed to generate notifications' });
  }
});

export default router;
