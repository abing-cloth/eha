import express from 'express';
import pool from '../database.js';
import validate from '../validate.js';
import { parsePagination, paginatedResponse } from '../paginate.js';

const router = express.Router();

// Get products with pagination, search, and category filter
router.get('/', async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, category_id } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(p.name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (category_id) {
      conditions.push(`p.category_id = $${paramIndex}`);
      params.push(category_id);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count total
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products p ${whereClause}`, params
    );
    const total = countResult.rows[0].count;

    // Fetch page
    const result = await pool.query(`
      SELECT
        p.*,
        c.name as category_name,
        c.color as category_color,
        z.name as zone_name,
        CASE WHEN p.quantity <= p.min_stock THEN true ELSE false END as is_low_stock
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN warehouse_zones z ON p.zone_id = z.id
      ${whereClause}
      ORDER BY SPLIT_PART(p.sku, '-', 3), LPAD(REGEXP_REPLACE(SPLIT_PART(p.sku, '-', 1), '^0+', ''), 4, '0'), p.sku
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    res.json(paginatedResponse(result.rows, total, page, limit));
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT
        p.*,
        c.name as category_name,
        z.name as zone_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN warehouse_zones z ON p.zone_id = z.id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Create new product
router.post('/',
  validate({ body: { sku: 'required', name: 'required', quantity: 'non_negative', min_stock: 'non_negative', price: 'non_negative' } }),
  async (req, res) => {
    try {
      const { sku, name, description, category_id, quantity, min_stock, zone_id, price } = req.body;

      const result = await pool.query(`
        INSERT INTO products (sku, name, description, category_id, quantity, min_stock, zone_id, price)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [sku, name, description, category_id, quantity || 0, min_stock || 10, zone_id, price || 0]);

      res.status(201).json(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: `SKU "${req.body.sku}" sudah digunakan` });
      }
      console.error('Error creating product:', error);
      res.status(500).json({ error: 'Failed to create product' });
    }
  }
);

// Update product
router.put('/:id',
  validate({ body: { name: 'required', quantity: 'non_negative', min_stock: 'non_negative', price: 'non_negative' } }),
  async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category_id, quantity, min_stock, zone_id, price } = req.body;

    const result = await pool.query(`
      UPDATE products
      SET name = $1, description = $2, category_id = $3, quantity = $4,
          min_stock = $5, zone_id = $6, price = $7, updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
    `, [name, description, category_id, quantity, min_stock, zone_id, price, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});  // closes router.put

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
