import express from 'express';
import pool from '../database.js';

const router = express.Router();

// Get all warehouse zones
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        z.*,
        COALESCE(SUM(p.quantity), 0) as current_stock,
        COUNT(p.id) as product_count,
        ROUND((COALESCE(SUM(p.quantity), 0)::numeric / z.capacity * 100), 1) as utilization
      FROM warehouse_zones z
      LEFT JOIN products p ON z.id = p.zone_id
      GROUP BY z.id
      ORDER BY z.id
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching zones:', error);
    res.status(500).json({ error: 'Failed to fetch zones' });
  }
});

export default router;
