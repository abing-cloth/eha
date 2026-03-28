import express from 'express';
import pool from '../database.js';

const router = express.Router();

// ─── List Periods ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { period_type } = req.query;
    let query = 'SELECT * FROM fiscal_periods';
    const params = [];
    if (period_type) {
      query += ' WHERE period_type = $1';
      params.push(period_type);
    }
    query += ' ORDER BY start_date DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching periods:', error);
    res.status(500).json({ error: 'Gagal mengambil data periode' });
  }
});

// ─── Get Period Detail ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM fiscal_periods WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Periode tidak ditemukan' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching period:', error);
    res.status(500).json({ error: 'Gagal mengambil detail periode' });
  }
});

// ─── Close Period (Tutup Buku) ────────────────────────────────
router.post('/close', async (req, res) => {
  try {
    const { period_type, period_code, start_date, end_date, closed_by, notes } = req.body;

    if (!period_type || !start_date || !end_date) {
      return res.status(400).json({ error: 'Tipe periode, tanggal mulai dan akhir wajib diisi' });
    }

    // Check if period already exists
    const existing = await pool.query('SELECT id, status FROM fiscal_periods WHERE period_code = $1', [period_code]);
    if (existing.rows.length > 0 && existing.rows[0].status !== 'open') {
      return res.status(409).json({ error: 'Periode ini sudah ditutup' });
    }

    // Calculate Revenue
    const revenueResult = await pool.query(`
      SELECT COALESCE(SUM(total_amount), 0) as total_revenue
      FROM sales
      WHERE status = 'completed' AND sale_date >= $1 AND sale_date <= ($2::date + INTERVAL '1 day')
    `, [start_date, end_date]);
    const totalRevenue = Number.parseFloat(revenueResult.rows[0].total_revenue);

    // Calculate COGS (cost_price × quantity sold)
    const cogsResult = await pool.query(`
      SELECT COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as total_cogs
      FROM sales_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= ($2::date + INTERVAL '1 day')
    `, [start_date, end_date]);
    const totalCogs = Number.parseFloat(cogsResult.rows[0].total_cogs);

    // Calculate Expenses
    const expenseResult = await pool.query(`
      SELECT COALESCE(SUM(amount), 0) as total_expenses
      FROM expenses
      WHERE expense_date >= $1 AND expense_date <= $2
    `, [start_date, end_date]);
    const totalExpenses = Number.parseFloat(expenseResult.rows[0].total_expenses);

    // Expense breakdown by category
    const breakdownResult = await pool.query(`
      SELECT ec.name, ec.code, ec.color, COALESCE(SUM(e.amount), 0) as amount
      FROM expense_categories ec
      LEFT JOIN expenses e ON e.category_id = ec.id AND e.expense_date >= $1 AND e.expense_date <= $2
      GROUP BY ec.id, ec.name, ec.code, ec.color
      HAVING COALESCE(SUM(e.amount), 0) > 0
      ORDER BY amount DESC
    `, [start_date, end_date]);

    const grossProfit = totalRevenue - totalCogs;
    const netIncome = grossProfit - totalExpenses;

    // Upsert period
    let result;
    if (existing.rows.length > 0) {
      result = await pool.query(`
        UPDATE fiscal_periods SET
          total_revenue = $1, total_cogs = $2, gross_profit = $3,
          total_expenses = $4, net_income = $5, expense_breakdown = $6,
          status = 'closed', closed_by = $7, closed_at = NOW(), notes = $8
        WHERE period_code = $9
        RETURNING *
      `, [totalRevenue, totalCogs, grossProfit, totalExpenses, netIncome,
          JSON.stringify(breakdownResult.rows), closed_by || 'System', notes, period_code]);
    } else {
      result = await pool.query(`
        INSERT INTO fiscal_periods
          (period_type, period_code, start_date, end_date, status,
           total_revenue, total_cogs, gross_profit, total_expenses, net_income,
           expense_breakdown, closed_by, closed_at, notes)
        VALUES ($1, $2, $3, $4, 'closed', $5, $6, $7, $8, $9, $10, $11, NOW(), $12)
        RETURNING *
      `, [period_type, period_code, start_date, end_date,
          totalRevenue, totalCogs, grossProfit, totalExpenses, netIncome,
          JSON.stringify(breakdownResult.rows), closed_by || 'System', notes]);
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error closing period:', error);
    res.status(500).json({ error: 'Gagal menutup periode' });
  }
});

// ─── Reopen Period ────────────────────────────────────────────
router.put('/:id/reopen', async (req, res) => {
  try {
    const result = await pool.query(`
      UPDATE fiscal_periods SET status = 'open', closed_by = NULL, closed_at = NULL
      WHERE id = $1 AND status != 'locked'
      RETURNING *
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Periode tidak bisa dibuka kembali (locked atau tidak ditemukan)' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error reopening period:', error);
    res.status(500).json({ error: 'Gagal membuka kembali periode' });
  }
});

export default router;
