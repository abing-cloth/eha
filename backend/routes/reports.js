import express from 'express';
import pool from '../database.js';

const router = express.Router();

// Helper: default date range (last 30 days)
function getDateRange(req) {
  const end = req.query.end_date || new Date().toISOString().split('T')[0];
  const start = req.query.start_date || new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  return { start, end: end + ' 23:59:59' };
}

// ─── Summary ──────────────────────────────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);

    const stats = await pool.query(`
      SELECT
        COUNT(*) as total_orders,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_revenue,
        COALESCE(AVG(CASE WHEN status = 'completed' THEN total_amount END), 0) as avg_order_value,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END), 0) as pending_revenue,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders
      FROM sales
      WHERE sale_date >= $1 AND sale_date <= $2
    `, [start, end]);

    const topProduct = await pool.query(`
      SELECT p.name, p.sku, SUM(si.subtotal) as revenue, SUM(si.quantity) as qty
      FROM sales_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2
      GROUP BY p.id, p.name, p.sku
      ORDER BY revenue DESC
      LIMIT 1
    `, [start, end]);

    res.json({
      ...stats.rows[0],
      top_product: topProduct.rows[0] || null,
    });
  } catch (error) {
    console.error('Report summary error:', error);
    res.status(500).json({ error: 'Gagal mengambil ringkasan laporan' });
  }
});

// ─── Revenue Trend ────────────────────────────────────────────
router.get('/revenue-trend', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);

    // Auto group_by based on range
    const diffDays = Math.ceil((new Date(end) - new Date(start)) / 86400000);
    let groupBy = req.query.group_by || (diffDays > 180 ? 'month' : diffDays > 90 ? 'week' : 'day');
    if (!['day', 'week', 'month'].includes(groupBy)) groupBy = 'day';

    const result = await pool.query(`
      SELECT
        DATE_TRUNC($3, s.sale_date) as period,
        COALESCE(SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END), 0) as revenue,
        COUNT(CASE WHEN s.status = 'completed' THEN 1 END) as order_count,
        COALESCE(SUM(CASE WHEN s.status = 'pending' THEN s.total_amount ELSE 0 END), 0) as pending
      FROM sales s
      WHERE s.sale_date >= $1 AND s.sale_date <= $2
      GROUP BY period
      ORDER BY period ASC
    `, [start, end, groupBy]);

    res.json({ data: result.rows, group_by: groupBy });
  } catch (error) {
    console.error('Revenue trend error:', error);
    res.status(500).json({ error: 'Gagal mengambil tren pendapatan' });
  }
});

// ─── Revenue by Source ────────────────────────────────────────
router.get('/revenue-by-source', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);

    const result = await pool.query(`
      SELECT
        COALESCE(source, 'Other') as source,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as order_count
      FROM sales
      WHERE sale_date >= $1 AND sale_date <= $2
      GROUP BY source
      ORDER BY revenue DESC
    `, [start, end]);

    res.json(result.rows);
  } catch (error) {
    console.error('Revenue by source error:', error);
    res.status(500).json({ error: 'Gagal mengambil data per sumber' });
  }
});

// ─── Top Products ─────────────────────────────────────────────
router.get('/top-products', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);
    const limit = Math.min(Number.parseInt(req.query.limit) || 10, 50);

    const result = await pool.query(`
      SELECT
        p.id, p.name, p.sku,
        COALESCE(SUM(si.subtotal), 0) as total_revenue,
        COALESCE(SUM(si.quantity), 0) as total_quantity,
        COUNT(DISTINCT s.id) as order_count
      FROM sales_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2
      GROUP BY p.id, p.name, p.sku
      ORDER BY total_revenue DESC
      LIMIT $3
    `, [start, end, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Top products error:', error);
    res.status(500).json({ error: 'Gagal mengambil produk terlaris' });
  }
});

// ─── Top Customers ────────────────────────────────────────────
router.get('/top-customers', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);
    const limit = Math.min(Number.parseInt(req.query.limit) || 10, 50);

    const result = await pool.query(`
      SELECT
        COALESCE(c.name, s.customer_name, 'Walk-in') as customer_name,
        c.id as customer_id,
        COALESCE(SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END), 0) as total_revenue,
        COUNT(CASE WHEN s.status = 'completed' THEN 1 END) as order_count,
        MAX(s.sale_date) as last_order_date
      FROM sales s
      LEFT JOIN customers c ON c.id = s.customer_id
      WHERE s.sale_date >= $1 AND s.sale_date <= $2
      GROUP BY c.id, c.name, s.customer_name
      HAVING SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END) > 0
      ORDER BY total_revenue DESC
      LIMIT $3
    `, [start, end, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Top customers error:', error);
    res.status(500).json({ error: 'Gagal mengambil data customer' });
  }
});

// ─── Profit & Loss Statement ──────────────────────────────────
router.get('/profit-loss', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);

    // Revenue
    const rev = await pool.query(`
      SELECT COALESCE(SUM(total_amount), 0) as total_revenue,
             COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders
      FROM sales WHERE status = 'completed' AND sale_date >= $1 AND sale_date <= $2
    `, [start, end]);

    // COGS
    const cogs = await pool.query(`
      SELECT COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as total_cogs
      FROM sales_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2
    `, [start, end]);

    // Expenses by category
    const expenses = await pool.query(`
      SELECT ec.name, ec.code, ec.color, ec.category_type,
             COALESCE(SUM(e.amount), 0) as amount
      FROM expense_categories ec
      LEFT JOIN expenses e ON e.category_id = ec.id AND e.expense_date >= $1 AND e.expense_date <= $2
      GROUP BY ec.id, ec.name, ec.code, ec.color, ec.category_type
      ORDER BY amount DESC
    `, [start, end.split(' ')[0]]);

    const totalRevenue = Number.parseFloat(rev.rows[0].total_revenue);
    const totalCogs = Number.parseFloat(cogs.rows[0].total_cogs);
    const totalExpenses = expenses.rows.reduce((sum, e) => sum + Number.parseFloat(e.amount), 0);
    const grossProfit = totalRevenue - totalCogs;
    const netIncome = grossProfit - totalExpenses;

    res.json({
      revenue: totalRevenue,
      cogs: totalCogs,
      gross_profit: grossProfit,
      gross_margin: totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100).toFixed(1) : 0,
      expenses: totalExpenses,
      expense_breakdown: expenses.rows,
      net_income: netIncome,
      net_margin: totalRevenue > 0 ? ((netIncome / totalRevenue) * 100).toFixed(1) : 0,
      completed_orders: Number.parseInt(rev.rows[0].completed_orders),
    });
  } catch (error) {
    console.error('Profit-loss error:', error);
    res.status(500).json({ error: 'Gagal mengambil laporan laba rugi' });
  }
});

// ─── Expense Trend ────────────────────────────────────────────
router.get('/expense-trend', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);
    const diffDays = Math.ceil((new Date(end) - new Date(start)) / 86400000);
    let groupBy = diffDays > 90 ? 'month' : 'day';

    const result = await pool.query(`
      SELECT DATE_TRUNC($3, e.expense_date) as period,
             COALESCE(SUM(e.amount), 0) as total
      FROM expenses e
      WHERE e.expense_date >= $1 AND e.expense_date <= $2
      GROUP BY period ORDER BY period ASC
    `, [start, end.split(' ')[0], groupBy]);

    res.json({ data: result.rows, group_by: groupBy });
  } catch (error) {
    console.error('Expense trend error:', error);
    res.status(500).json({ error: 'Gagal mengambil tren pengeluaran' });
  }
});

export default router;
