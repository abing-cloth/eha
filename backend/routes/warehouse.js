import express from 'express';
import pool from '../database.js';
import { parsePagination, paginatedResponse } from '../paginate.js';

const router = express.Router();

// Get all warehouse zones with detailed stats
router.get('/zones', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        wz.*,
        COUNT(DISTINCT p.id) as product_count,
        COALESCE(SUM(p.quantity), 0) as current_stock,
        ROUND((COALESCE(SUM(p.quantity), 0)::numeric / wz.capacity) * 100, 2) as utilization
      FROM warehouse_zones wz
      LEFT JOIN products p ON p.zone_id = wz.id
      GROUP BY wz.id
      ORDER BY wz.name
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching warehouse zones:', error);
    res.status(500).json({ error: 'Failed to fetch warehouse zones' });
  }
});

// Get zone details with products (paginated)
router.get('/zones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { size, search } = req.query;
    const { page, limit, offset } = parsePagination(req.query);

    const conditions = ['p.zone_id = $1'];
    const params = [id];
    let paramIndex = 2;

    // Filter by size (extract from SKU)
    if (size) {
      conditions.push(`p.sku LIKE $${paramIndex}`);
      params.push(`${size}-%`);
      paramIndex++;
    }

    // Search filter
    if (search) {
      conditions.push(`(p.name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products p ${whereClause}`, params
    );
    const total = countResult.rows[0].count;

    const result = await pool.query(`
      SELECT p.*, c.name as category_name, s.name as supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      ${whereClause}
      ORDER BY p.sku
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    res.json(paginatedResponse(result.rows, total, page, limit));
  } catch (error) {
    console.error('Error fetching zone products:', error);
    res.status(500).json({ error: 'Failed to fetch zone products' });
  }
});

// Update zone info
router.put('/zones/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, capacity, location } = req.body;

    const result = await pool.query(
      `UPDATE warehouse_zones
       SET name = $1, capacity = $2, location = $3
       WHERE id = $4 RETURNING *`,
      [name, capacity, location, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Zone not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating zone:', error);
    res.status(500).json({ error: 'Failed to update zone' });
  }
});

// Get available sizes (extracted from products)
router.get('/sizes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT
        SUBSTRING(sku FROM 1 FOR 4) as size_code,
        SUBSTRING(sku FROM 1 FOR 4)::integer as size_value,
        COUNT(*) as product_count
      FROM products
      WHERE sku ~ '^[0-9]{4}-'
      GROUP BY size_code, size_value
      ORDER BY size_value
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching sizes:', error);
    res.status(500).json({ error: 'Failed to fetch sizes' });
  }
});

export default router;
