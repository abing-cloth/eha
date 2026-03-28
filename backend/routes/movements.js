import express from 'express';
import pool from '../database.js';
import validate from '../validate.js';
import { parsePagination, paginatedResponse } from '../paginate.js';

const router = express.Router();

// Get stock movements with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, type } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(p.name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex} OR sm.reference ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (type && ['inbound', 'outbound'].includes(type)) {
      conditions.push(`sm.type = $${paramIndex}`);
      params.push(type);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM stock_movements sm LEFT JOIN products p ON sm.product_id = p.id ${whereClause}`, params
    );
    const total = countResult.rows[0].count;

    const result = await pool.query(`
      SELECT
        sm.*,
        p.sku,
        p.name as product_name,
        c.name as category_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      ${whereClause}
      ORDER BY sm.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    res.json(paginatedResponse(result.rows, total, page, limit));
  } catch (error) {
    console.error('Error fetching movements:', error);
    res.status(500).json({ error: 'Failed to fetch movements' });
  }
});

// Get movements by product ID
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const result = await pool.query(`
      SELECT * FROM stock_movements
      WHERE product_id = $1
      ORDER BY created_at DESC
    `, [productId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching product movements:', error);
    res.status(500).json({ error: 'Failed to fetch product movements' });
  }
});

// Create new stock movement (inbound/outbound)
router.post('/',
  validate({ body: { product_id: 'required', type: 'required', quantity: 'positive' } }),
  async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { product_id, type, quantity, reference, notes, created_by } = req.body;

    // Validate type
    if (!['inbound', 'outbound'].includes(type)) {
      return res.status(400).json({ error: 'Type must be inbound or outbound' });
    }

    // Lock the product row and validate stock for outbound
    const productResult = await client.query(
      'SELECT id, name, quantity FROM products WHERE id = $1 FOR UPDATE',
      [product_id]
    );

    if (productResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: `Product ID ${product_id} not found` });
    }

    if (type === 'outbound') {
      const product = productResult.rows[0];
      if (product.quantity < quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: `Stok tidak cukup untuk "${product.name}". Tersedia: ${product.quantity}, diminta: ${quantity}`
        });
      }
    }

    // Insert movement
    const movementResult = await client.query(`
      INSERT INTO stock_movements (product_id, type, quantity, reference, notes, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [product_id, type, quantity, reference, notes, created_by || 'System']);

    // Update product quantity
    const quantityChange = type === 'inbound' ? quantity : -quantity;
    await client.query(`
      UPDATE products
      SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `, [quantityChange, product_id]);

    await client.query('COMMIT');
    res.status(201).json(movementResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating movement:', error);
    res.status(500).json({ error: 'Failed to create movement' });
  } finally {
    client.release();
  }
});

// Get movement statistics (for charts)
router.get('/stats/daily', async (req, res) => {
  try {
    const days = Number.parseInt(req.query.days, 10) || 7;
    if (days < 1 || days > 365) {
      return res.status(400).json({ error: 'Days must be between 1 and 365' });
    }

    const result = await pool.query(`
      SELECT
        DATE(created_at) as date,
        type,
        SUM(quantity) as total
      FROM stock_movements
      WHERE created_at >= CURRENT_DATE - make_interval(days => $1)
      GROUP BY DATE(created_at), type
      ORDER BY date ASC
    `, [days]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching movement stats:', error);
    res.status(500).json({ error: 'Failed to fetch movement stats' });
  }
});

export default router;
