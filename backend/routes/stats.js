import express from 'express';
import pool from '../database.js';

const router = express.Router();

// Get dashboard statistics
router.get('/', async (req, res) => {
  try {
    // Total products
    const totalProducts = await pool.query('SELECT COUNT(*) as count FROM products');

    // Inbound today
    const inboundToday = await pool.query(`
      SELECT COALESCE(SUM(quantity), 0) as total
      FROM stock_movements
      WHERE type = 'inbound' AND DATE(created_at) = CURRENT_DATE
    `);

    // Outbound today
    const outboundToday = await pool.query(`
      SELECT COALESCE(SUM(quantity), 0) as total
      FROM stock_movements
      WHERE type = 'outbound' AND DATE(created_at) = CURRENT_DATE
    `);

    // Low stock alerts
    const lowStock = await pool.query(`
      SELECT COUNT(*) as count
      FROM products
      WHERE quantity <= min_stock
    `);

    // Category distribution
    const categoryDist = await pool.query(`
      SELECT
        c.name,
        c.color,
        COUNT(p.id) as count,
        COALESCE(SUM(p.quantity), 0) as total_quantity
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id, c.name, c.color
      ORDER BY count DESC
    `);

    // Warehouse zones with capacity
    const zones = await pool.query(`
      SELECT
        z.*,
        COALESCE(SUM(p.quantity), 0) as current_stock,
        ROUND((COALESCE(SUM(p.quantity), 0)::numeric / z.capacity * 100), 1) as utilization
      FROM warehouse_zones z
      LEFT JOIN products p ON z.id = p.zone_id
      GROUP BY z.id
      ORDER BY z.id
    `);

    res.json({
      totalProducts: Number.parseInt(totalProducts.rows[0].count),
      inboundToday: Number.parseInt(inboundToday.rows[0].total),
      outboundToday: Number.parseInt(outboundToday.rows[0].total),
      lowStockAlerts: Number.parseInt(lowStock.rows[0].count),
      categoryDistribution: categoryDist.rows,
      warehouseZones: zones.rows
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get recent activity
router.get('/activity', async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const result = await pool.query(`
      SELECT
        sm.id,
        sm.type,
        sm.quantity,
        sm.reference,
        sm.created_at,
        p.sku,
        p.name as product_name,
        c.name as category_name,
        wz.name as zone_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN warehouse_zones wz ON p.zone_id = wz.id
      ORDER BY sm.created_at DESC
      LIMIT $1
    `, [limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

export default router;
