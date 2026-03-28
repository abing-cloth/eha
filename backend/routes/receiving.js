import express from 'express';
import pool from '../database.js';
import validate from '../validate.js';
import { parsePagination, paginatedResponse } from '../paginate.js';

const router = express.Router();

// Get receiving orders with pagination
router.get('/', async (req, res) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(s.name ILIKE $${paramIndex} OR ro.reference ILIKE $${paramIndex} OR ro.po_number ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM receiving_orders ro LEFT JOIN suppliers s ON s.id = ro.supplier_id ${whereClause}`, params
    );
    const total = countResult.rows[0].count;

    const result = await pool.query(`
      SELECT ro.*, s.name as supplier_name,
        (SELECT COUNT(*) FROM receiving_items ri WHERE ri.receiving_order_id = ro.id) as items_count
      FROM receiving_orders ro
      LEFT JOIN suppliers s ON s.id = ro.supplier_id
      ${whereClause}
      ORDER BY ro.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, limit, offset]);

    res.json(paginatedResponse(result.rows, total, page, limit));
  } catch (error) {
    console.error('Error fetching receiving orders:', error);
    res.status(500).json({ error: 'Failed to fetch receiving orders' });
  }
});

// Get single receiving order with items
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const orderResult = await pool.query(`
      SELECT ro.*, s.name as supplier_name, s.contact_person, s.phone as supplier_phone
      FROM receiving_orders ro
      LEFT JOIN suppliers s ON s.id = ro.supplier_id
      WHERE ro.id = $1
    `, [id]);

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Receiving order not found' });
    }

    const itemsResult = await pool.query(`
      SELECT ri.*, p.name as product_name, p.sku
      FROM receiving_items ri
      LEFT JOIN products p ON p.id = ri.product_id
      WHERE ri.receiving_order_id = $1
      ORDER BY ri.id
    `, [id]);

    const order = orderResult.rows[0];
    order.items = itemsResult.rows;

    res.json(order);
  } catch (error) {
    console.error('Error fetching receiving order:', error);
    res.status(500).json({ error: 'Failed to fetch receiving order' });
  }
});

// Create new receiving order (batch inbound)
router.post('/',
  validate({ body: { supplier_id: 'required', items: 'required' } }),
  async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { supplier_id, po_number, surat_jalan, notes, received_by, items } = req.body;

    // Validate supplier exists
    const supplierCheck = await client.query('SELECT id, name FROM suppliers WHERE id = $1', [supplier_id]);
    if (supplierCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Supplier tidak ditemukan' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Minimal 1 item' });
    }

    // Filter and validate items before processing
    const validItems = items.filter(item => item.product_id && Number.parseInt(item.quantity) > 0);
    if (validItems.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Minimal 1 item dengan product dan qty > 0' });
    }

    // Generate unique reference: RCV-YYYYMMDD-HHMMSSmmm
    const now = new Date();
    const ref = `RCV-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}${String(now.getMilliseconds()).padStart(3,'0')}`;

    // Calculate total from valid items only
    let total_quantity = 0;
    for (const item of validItems) {
      total_quantity += Number.parseInt(item.quantity) || 0;
    }

    // Create receiving order
    const orderResult = await client.query(
      `INSERT INTO receiving_orders (supplier_id, reference, po_number, surat_jalan, notes, received_by, total_items, total_quantity)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [supplier_id, ref, po_number || null, surat_jalan || null, notes || null, received_by || 'System', validItems.length, total_quantity]
    );

    const order = orderResult.rows[0];

    // Process each valid item
    for (const item of validItems) {
      const qty = Number.parseInt(item.quantity);

      // Validate product exists and lock row
      const productCheck = await client.query(
        'SELECT id, name, quantity FROM products WHERE id = $1 FOR UPDATE',
        [item.product_id]
      );

      if (productCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Product ID ${item.product_id} tidak ditemukan` });
      }

      const unitCost = Number.parseFloat(item.unit_cost) || 0;
      const totalCost = unitCost * qty;

      // Insert receiving item
      await client.query(
        `INSERT INTO receiving_items (receiving_order_id, product_id, quantity, unit_cost, total_cost)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, item.product_id, qty, unitCost, totalCost]
      );

      // Update product stock and cost_price
      if (unitCost > 0) {
        await client.query(
          'UPDATE products SET quantity = quantity + $1, cost_price = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
          [qty, unitCost, item.product_id]
        );
      } else {
        await client.query(
          'UPDATE products SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
          [qty, item.product_id]
        );
      }

      // Create stock movement record
      await client.query(
        `INSERT INTO stock_movements (product_id, type, quantity, reference, notes, supplier_id, created_by)
         VALUES ($1, 'inbound', $2, $3, $4, $5, $6)`,
        [item.product_id, qty, ref, `Penerimaan dari ${supplierCheck.rows[0].name}`, supplier_id, received_by || 'System']
      );
    }

    await client.query('COMMIT');

    // Fetch complete order
    const completeResult = await pool.query(`
      SELECT ro.*, s.name as supplier_name
      FROM receiving_orders ro
      LEFT JOIN suppliers s ON s.id = ro.supplier_id
      WHERE ro.id = $1
    `, [order.id]);

    res.status(201).json(completeResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating receiving order:', error);
    res.status(500).json({ error: 'Failed to create receiving order' });
  } finally {
    client.release();
  }
});

// Delete receiving order (restore stock)
router.delete('/:id', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { id } = req.params;

    // Get items with lock to restore stock
    const itemsResult = await client.query(
      'SELECT ri.product_id, ri.quantity, p.quantity AS current_stock, p.name AS product_name FROM receiving_items ri JOIN products p ON p.id = ri.product_id WHERE ri.receiving_order_id = $1 FOR UPDATE OF p',
      [id]
    );

    // Get reference for movement cleanup
    const orderResult = await client.query('SELECT reference FROM receiving_orders WHERE id = $1 FOR UPDATE', [id]);
    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Receiving order not found' });
    }

    // Validate stock won't go negative
    for (const item of itemsResult.rows) {
      if (item.current_stock < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: `Tidak bisa hapus: stok "${item.product_name}" saat ini (${item.current_stock}) lebih kecil dari qty penerimaan (${item.quantity}). Stok sudah terjual.`
        });
      }
    }

    // Restore stock
    for (const item of itemsResult.rows) {
      await client.query(
        'UPDATE products SET quantity = quantity - $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Delete related stock movements
    await client.query('DELETE FROM stock_movements WHERE reference = $1', [orderResult.rows[0].reference]);

    // Delete order (cascade deletes items)
    await client.query('DELETE FROM receiving_orders WHERE id = $1', [id]);

    await client.query('COMMIT');
    res.json({ message: 'Receiving order deleted and stock restored' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting receiving order:', error);
    res.status(500).json({ error: 'Failed to delete receiving order' });
  } finally {
    client.release();
  }
});

export default router;
