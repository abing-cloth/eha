import express from 'express';
import pool from '../database.js';

const router = express.Router();

// ─── List Categories ──────────────────────────────────────────
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM expense_categories ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching expense categories:', error);
    res.status(500).json({ error: 'Gagal mengambil kategori' });
  }
});

// ─── List Expenses (paginated) ────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { start_date, end_date, category_id, search } = req.query;
    const safePage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const safeLimit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));

    let where = [];
    let params = [];
    let idx = 1;

    if (start_date) { where.push(`e.expense_date >= $${idx++}`); params.push(start_date); }
    if (end_date) { where.push(`e.expense_date <= $${idx++}`); params.push(end_date); }
    if (category_id) { where.push(`e.category_id = $${idx++}`); params.push(category_id); }
    if (search) { where.push(`(e.description ILIKE $${idx} OR e.reference ILIKE $${idx})`); params.push(`%${search}%`); idx++; }

    const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

    const countResult = await pool.query(`SELECT COUNT(*) FROM expenses e ${whereClause}`, params);
    const total = Number.parseInt(countResult.rows[0].count, 10);
    const offset = (safePage - 1) * safeLimit;

    const result = await pool.query(`
      SELECT e.*, ec.name as category_name, ec.color as category_color, ec.code as category_code
      FROM expenses e
      LEFT JOIN expense_categories ec ON e.category_id = ec.id
      ${whereClause}
      ORDER BY e.expense_date DESC, e.created_at DESC
      LIMIT $${idx++} OFFSET $${idx}
    `, [...params, safeLimit, offset]);

    res.json({
      data: result.rows,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      }
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ error: 'Gagal mengambil data pengeluaran' });
  }
});

// ─── Summary by Category ──────────────────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const end = req.query.end_date || new Date().toISOString().split('T')[0];
    const start = req.query.start_date || new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

    const result = await pool.query(`
      SELECT
        ec.id, ec.name, ec.code, ec.color, ec.category_type,
        COALESCE(SUM(e.amount), 0) as total_amount,
        COUNT(e.id) as transaction_count
      FROM expense_categories ec
      LEFT JOIN expenses e ON e.category_id = ec.id
        AND e.expense_date >= $1 AND e.expense_date <= $2
      GROUP BY ec.id, ec.name, ec.code, ec.color, ec.category_type
      ORDER BY total_amount DESC
    `, [start, end]);

    const totalExpenses = result.rows.reduce((sum, r) => sum + Number.parseFloat(r.total_amount), 0);

    res.json({
      categories: result.rows,
      total_expenses: totalExpenses,
      period: { start, end },
    });
  } catch (error) {
    console.error('Error fetching expense summary:', error);
    res.status(500).json({ error: 'Gagal mengambil ringkasan pengeluaran' });
  }
});

// ─── Create Expense ───────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { category_id, amount, expense_date, description, reference, created_by } = req.body;

    if (!category_id || !amount) {
      return res.status(400).json({ error: 'Kategori dan jumlah wajib diisi' });
    }

    if (Number.parseFloat(amount) <= 0 || !Number.isFinite(Number.parseFloat(amount))) {
      return res.status(400).json({ error: 'Jumlah harus lebih dari 0' });
    }

    const result = await pool.query(`
      INSERT INTO expenses (category_id, amount, expense_date, description, reference, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [category_id, amount, expense_date || new Date().toISOString().split('T')[0], description, reference, created_by || 'System']);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating expense:', error);
    res.status(500).json({ error: 'Gagal menyimpan pengeluaran' });
  }
});

// ─── Update Expense ───────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { category_id, amount, expense_date, description, reference } = req.body;
    const result = await pool.query(`
      UPDATE expenses SET
        category_id = COALESCE($1, category_id),
        amount = COALESCE($2, amount),
        expense_date = COALESCE($3, expense_date),
        description = COALESCE($4, description),
        reference = COALESCE($5, reference),
        updated_at = NOW()
      WHERE id = $6
      RETURNING *
    `, [category_id, amount, expense_date, description, reference, req.params.id]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Pengeluaran tidak ditemukan' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({ error: 'Gagal update pengeluaran' });
  }
});

// ─── Delete Expense ───────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM expenses WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pengeluaran tidak ditemukan' });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({ error: 'Gagal menghapus pengeluaran' });
  }
});

export default router;
