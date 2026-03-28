import express from 'express';
import pool from '../database.js';
import { authenticateApiKey, requireScope } from '../middleware/apiKeyAuth.js';
import { buildFullReport } from './external.js';

const router = express.Router();

// AI CC compatible endpoints - require API key
router.use(authenticateApiKey);
router.use(requireScope('read'));

// GET /api/v1/monitor/stats - AI CC standard stats endpoint
router.get('/monitor/stats', async (_req, res) => {
  try {
    const [totalProducts, inbound, outbound, lowStock, totalSales, revenue] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM products'),
      pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'inbound' AND DATE(created_at) = CURRENT_DATE`),
      pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'outbound' AND DATE(created_at) = CURRENT_DATE`),
      pool.query('SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock'),
      pool.query(`SELECT COUNT(*) as count FROM sales WHERE DATE(sale_date) = CURRENT_DATE`),
      pool.query(`SELECT COALESCE(SUM(total_amount), 0) as total FROM sales WHERE status = 'completed' AND DATE(sale_date) = CURRENT_DATE`),
    ]);

    res.json({
      status: 'online',
      service: 'navexa-wms',
      uptime: process.uptime(),
      stats: {
        total_products: Number.parseInt(totalProducts.rows[0].count),
        inbound_today: Number.parseInt(inbound.rows[0].total),
        outbound_today: Number.parseInt(outbound.rows[0].total),
        low_stock_alerts: Number.parseInt(lowStock.rows[0].count),
        sales_today: Number.parseInt(totalSales.rows[0].count),
        revenue_today: Number.parseFloat(revenue.rows[0].total),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('AI CC monitor/stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/v1/sessions - AI CC standard sessions/connections endpoint
router.get('/sessions', async (_req, res) => {
  try {
    const activeUsers = await pool.query(`SELECT id, username, full_name, role, last_login FROM users WHERE last_login IS NOT NULL ORDER BY last_login DESC LIMIT 20`);

    res.json({
      service: 'navexa-wms',
      active_sessions: activeUsers.rows,
      total: activeUsers.rows.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('AI CC sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// GET /api/v1/activity - AI CC standard activity endpoint
router.get('/activity', async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const result = await pool.query(`
      SELECT sm.id, sm.type, sm.quantity, sm.reference, sm.created_at,
        p.sku, p.name as product_name, c.name as category_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY sm.created_at DESC LIMIT $1
    `, [limit]);

    res.json({
      service: 'navexa-wms',
      activities: result.rows,
      total: result.rows.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('AI CC activity error:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// GET /api/v1/sync - AI CC sync endpoint (full data pull)
router.get('/sync', async (_req, res) => {
  try {
    const report = await buildFullReport();
    res.json({
      service: 'navexa-wms',
      ...report,
    });
  } catch (error) {
    console.error('AI CC sync error:', error);
    res.status(500).json({ error: 'Failed to sync data' });
  }
});

export default router;
