import express from 'express';
import pool from '../database.js';
import validate from '../validate.js';
import { parsePagination, paginatedResponse } from '../paginate.js';

const router = express.Router();

// Get sales with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, status, source } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(COALESCE(s.customer_name, c.name) ILIKE $${paramIndex} OR s.tracking_number ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (status) {
      conditions.push(`s.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }

    if (source) {
      conditions.push(`s.source = $${paramIndex}`);
      params.push(source);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT s.id) FROM sales s LEFT JOIN customers c ON c.id = s.customer_id ${whereClause}`, params
    );
    const total = countResult.rows[0].count;

    const result = await pool.query(`
      SELECT s.*,
        COALESCE(s.customer_name, c.name) as customer_name,
        COUNT(si.id) as items_count
      FROM sales s
      LEFT JOIN customers c ON c.id = s.customer_id
      LEFT JOIN sales_items si ON si.sale_id = s.id
      ${whereClause}
      GROUP BY s.id, c.name
      ORDER BY s.sale_date DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    res.json(paginatedResponse(result.rows, total, page, limit));
  } catch (error) {
    console.error('Error fetching sales:', error);
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
});

// Get sales statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) as total_sales,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END), 0) as pending_amount,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_sales,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_sales
      FROM sales
    `);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching sales stats:', error);
    res.status(500).json({ error: 'Failed to fetch sales stats' });
  }
});

// Get distinct shop names by source (for autocomplete)
router.get('/shops', async (req, res) => {
  try {
    const { source } = req.query;
    const result = await pool.query(`
      SELECT DISTINCT shop_name
      FROM sales
      WHERE shop_name IS NOT NULL AND shop_name != ''
      ${source ? 'AND source = $1' : ''}
      ORDER BY shop_name
    `, source ? [source] : []);

    res.json(result.rows.map(r => r.shop_name));
  } catch (error) {
    console.error('Error fetching shop names:', error);
    res.status(500).json({ error: 'Failed to fetch shop names' });
  }
});

// Get single sale with items
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get sale header
    const saleResult = await pool.query(`
      SELECT s.*, c.name as customer_name, c.phone, c.email, c.address
      FROM sales s
      LEFT JOIN customers c ON c.id = s.customer_id
      WHERE s.id = $1
    `, [id]);

    if (saleResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    // Get sale items
    const itemsResult = await pool.query(`
      SELECT si.*, p.name as product_name, p.sku, c.name as category_name
      FROM sales_items si
      LEFT JOIN products p ON p.id = si.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE si.sale_id = $1
    `, [id]);

    const sale = saleResult.rows[0];
    sale.items = itemsResult.rows;

    res.json(sale);
  } catch (error) {
    console.error('Error fetching sale:', error);
    res.status(500).json({ error: 'Failed to fetch sale' });
  }
});

// Create new sale
router.post('/',
  validate({ body: { items: 'required', source: 'required' } }),
  async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { customer_name, source, shop_name, items, notes, created_by, tracking_number } = req.body;

    // Find or create customer
    let customer_id = null;
    if (customer_name) {
      // Check if customer exists
      const customerCheck = await client.query(
        'SELECT id FROM customers WHERE LOWER(name) = LOWER($1)',
        [customer_name]
      );

      if (customerCheck.rows.length > 0) {
        // Customer exists, use existing ID
        customer_id = customerCheck.rows[0].id;
      } else {
        // Create new customer
        const newCustomer = await client.query(
          `INSERT INTO customers (name, contact_person, created_at)
           VALUES ($1, $1, NOW())
           RETURNING id`,
          [customer_name]
        );
        customer_id = newCustomer.rows[0].id;
      }
    }

    // Calculate total
    let total_amount = 0;
    for (const item of items) {
      total_amount += item.quantity * item.unit_price;
    }

    // Create sale
    const saleResult = await client.query(
      `INSERT INTO sales (customer_id, customer_name, total_amount, status, source, shop_name, tracking_number, notes, created_by)
       VALUES ($1, $2, $3, 'pending', $4, $5, $6, $7, $8)
       RETURNING *`,
      [customer_id, customer_name, total_amount, source, shop_name || null, tracking_number, notes, created_by || 'System']
    );

    const sale = saleResult.rows[0];

    // Aggregate total quantity per product
    const aggregated = {};
    for (const item of items) {
      const pid = item.product_id;
      aggregated[pid] = (aggregated[pid] || 0) + item.quantity;
    }

    // Validate product exists
    for (const [productId] of Object.entries(aggregated)) {
      const stockCheck = await client.query(
        'SELECT id, name, quantity FROM products WHERE id = $1 FOR UPDATE',
        [productId]
      );

      if (stockCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Product ID ${productId} not found` });
      }
    }

    // Create sale items and update stock
    for (const item of items) {
      const subtotal = item.quantity * item.unit_price;

      // Insert sale item
      await client.query(
        `INSERT INTO sales_items (sale_id, product_id, quantity, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [sale.id, item.product_id, item.quantity, item.unit_price, subtotal]
      );

      // Update product quantity
      await client.query(
        'UPDATE products SET quantity = quantity - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );

      // Create stock movement
      await client.query(
        `INSERT INTO stock_movements (product_id, type, quantity, reference, notes, customer_id, created_by)
         VALUES ($1, 'outbound', $2, $3, $4, $5, $6)`,
        [item.product_id, item.quantity, `SALE-${sale.id}`, `Sale #${sale.id}`, customer_id, created_by || 'System']
      );
    }

    await client.query('COMMIT');

    // Fetch complete sale data
    const completeResult = await pool.query(`
      SELECT s.*, c.name as customer_name
      FROM sales s
      LEFT JOIN customers c ON c.id = s.customer_id
      WHERE s.id = $1
    `, [sale.id]);

    res.status(201).json(completeResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating sale:', error.message, error.detail || '');
    res.status(500).json({ error: `Gagal menyimpan: ${error.message}` });
  } finally {
    client.release();
  }
});

// Update sale details (tracking number, notes, source)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { tracking_number, notes, source, shop_name } = req.body;

    const result = await pool.query(
      `UPDATE sales
       SET tracking_number = COALESCE($1, tracking_number),
           notes = COALESCE($2, notes),
           source = COALESCE($3, source),
           shop_name = COALESCE($4, shop_name),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [tracking_number, notes, source, shop_name, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating sale:', error);
    res.status(500).json({ error: 'Failed to update sale' });
  }
});

// Update sale status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'completed', 'cancelled', 'shipped'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status tidak valid. Gunakan: ${validStatuses.join(', ')}` });
    }

    const result = await pool.query(
      `UPDATE sales SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating sale status:', error);
    res.status(500).json({ error: 'Failed to update sale status' });
  }
});

// Delete sale
router.delete('/:id', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { id } = req.params;

    // Get sale items with lock to restore stock
    const itemsResult = await client.query(
      'SELECT product_id, quantity FROM sales_items WHERE sale_id = $1 FOR UPDATE',
      [id]
    );

    // Restore stock (lock product rows to prevent race conditions)
    for (const item of itemsResult.rows) {
      await client.query(
        'UPDATE products SET quantity = quantity + $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Clean up related stock movements
    await client.query(
      'DELETE FROM stock_movements WHERE reference = $1',
      [`SALE-${id}`]
    );

    // Delete sale (cascade will delete items)
    const result = await client.query('DELETE FROM sales WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Sale not found' });
    }

    await client.query('COMMIT');
    res.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting sale:', error);
    res.status(500).json({ error: 'Failed to delete sale' });
  } finally {
    client.release();
  }
});

export default router;
