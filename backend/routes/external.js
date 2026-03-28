import express from 'express';
import rateLimit from 'express-rate-limit';
import pool from '../database.js';
import { authenticateApiKey, requireScope } from '../middleware/apiKeyAuth.js';

const router = express.Router();

// All external endpoints require valid API key + read scope
router.use(authenticateApiKey);
router.use(requireScope('read'));

// Helper: default date range (last 30 days)
function getDateRange(req) {
  const end = req.query.end_date || new Date().toISOString().split('T')[0];
  const start = req.query.start_date || new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  return { start, end: end + ' 23:59:59' };
}

// ─── Helper functions for parallel data fetching ────────────

async function fetchDashboard(start, end) {
  const [totalProducts, inbound, outbound, lowStock] = await Promise.all([
    pool.query('SELECT COUNT(*) as count FROM products'),
    pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'inbound' AND DATE(created_at) = CURRENT_DATE`),
    pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'outbound' AND DATE(created_at) = CURRENT_DATE`),
    pool.query('SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock'),
  ]);

  const [rev, cogsResult, expResult] = await Promise.all([
    pool.query(`SELECT COALESCE(SUM(total_amount), 0) as revenue FROM sales WHERE status = 'completed' AND sale_date >= $1 AND sale_date <= $2`, [start, end]),
    pool.query(`SELECT COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as cogs FROM sales_items si JOIN sales s ON s.id = si.sale_id JOIN products p ON p.id = si.product_id WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2`, [start, end]),
    pool.query(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE expense_date >= $1 AND expense_date <= $2`, [start, end.split(' ')[0]]),
  ]);

  const revenue = Number.parseFloat(rev.rows[0].revenue);
  const cogs = Number.parseFloat(cogsResult.rows[0].cogs);
  const expenses = Number.parseFloat(expResult.rows[0].total);

  const activity = await pool.query(`
    SELECT sm.type, sm.quantity, sm.reference, sm.created_at, p.sku, p.name as product_name
    FROM stock_movements sm LEFT JOIN products p ON sm.product_id = p.id
    ORDER BY sm.created_at DESC LIMIT 10
  `);

  const zones = await pool.query(`
    SELECT z.name, z.capacity,
      COALESCE(SUM(p.quantity), 0) as current_stock,
      ROUND((COALESCE(SUM(p.quantity), 0)::numeric / z.capacity * 100), 1) as utilization
    FROM warehouse_zones z LEFT JOIN products p ON z.id = p.zone_id
    GROUP BY z.id ORDER BY z.id
  `);

  return {
    kpi: {
      totalProducts: Number.parseInt(totalProducts.rows[0].count),
      inboundToday: Number.parseInt(inbound.rows[0].total),
      outboundToday: Number.parseInt(outbound.rows[0].total),
      lowStockAlerts: Number.parseInt(lowStock.rows[0].count),
    },
    financials: { revenue, cogs, grossProfit: revenue - cogs, expenses, netIncome: revenue - cogs - expenses },
    recentActivity: activity.rows,
    warehouse: zones.rows,
  };
}

async function fetchStats() {
  const [totalProducts, inbound, outbound, lowStock, categoryDist] = await Promise.all([
    pool.query('SELECT COUNT(*) as count FROM products'),
    pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'inbound' AND DATE(created_at) = CURRENT_DATE`),
    pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'outbound' AND DATE(created_at) = CURRENT_DATE`),
    pool.query('SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock'),
    pool.query(`SELECT c.name, c.color, COUNT(p.id) as count, COALESCE(SUM(p.quantity), 0) as total_quantity FROM categories c LEFT JOIN products p ON c.id = p.category_id GROUP BY c.id, c.name, c.color ORDER BY count DESC`),
  ]);

  return {
    totalProducts: Number.parseInt(totalProducts.rows[0].count),
    inboundToday: Number.parseInt(inbound.rows[0].total),
    outboundToday: Number.parseInt(outbound.rows[0].total),
    lowStockAlerts: Number.parseInt(lowStock.rows[0].count),
    categoryDistribution: categoryDist.rows,
  };
}

async function fetchReportSummary(start, end) {
  const result = await pool.query(`
    SELECT COUNT(*) as total_orders,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
      COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_revenue,
      COALESCE(AVG(CASE WHEN status = 'completed' THEN total_amount END), 0) as avg_order_value,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
      COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders
    FROM sales WHERE sale_date >= $1 AND sale_date <= $2
  `, [start, end]);
  return result.rows[0];
}

async function fetchRevenueTrend(start, end) {
  const diffDays = Math.ceil((new Date(end) - new Date(start)) / 86400000);
  const groupBy = diffDays > 180 ? 'month' : diffDays > 90 ? 'week' : 'day';
  const result = await pool.query(`
    SELECT DATE_TRUNC($3, s.sale_date) as period,
      COALESCE(SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END), 0) as revenue,
      COUNT(CASE WHEN s.status = 'completed' THEN 1 END) as order_count
    FROM sales s WHERE s.sale_date >= $1 AND s.sale_date <= $2
    GROUP BY period ORDER BY period ASC
  `, [start, end, groupBy]);
  return { data: result.rows, group_by: groupBy };
}

async function fetchProfitLoss(start, end) {
  const [rev, cogsResult, expenseResult] = await Promise.all([
    pool.query(`SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as orders FROM sales WHERE status = 'completed' AND sale_date >= $1 AND sale_date <= $2`, [start, end]),
    pool.query(`SELECT COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as cogs FROM sales_items si JOIN sales s ON s.id = si.sale_id JOIN products p ON p.id = si.product_id WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2`, [start, end]),
    pool.query(`SELECT ec.name, ec.code, COALESCE(SUM(e.amount), 0) as amount FROM expense_categories ec LEFT JOIN expenses e ON e.category_id = ec.id AND e.expense_date >= $1 AND e.expense_date <= $2 GROUP BY ec.id, ec.name, ec.code ORDER BY amount DESC`, [start, end.split(' ')[0]]),
  ]);
  const revenue = Number.parseFloat(rev.rows[0].revenue);
  const cogs = Number.parseFloat(cogsResult.rows[0].cogs);
  const expenses = expenseResult.rows.reduce((sum, e) => sum + Number.parseFloat(e.amount), 0);
  const grossProfit = revenue - cogs;
  const netIncome = grossProfit - expenses;
  return {
    revenue, cogs, gross_profit: grossProfit, expenses, net_income: netIncome,
    gross_margin: revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : 0,
    net_margin: revenue > 0 ? ((netIncome / revenue) * 100).toFixed(1) : 0,
    expense_breakdown: expenseResult.rows,
  };
}

async function fetchRevenueBySource(start, end) {
  const result = await pool.query(`
    SELECT COALESCE(source, 'Other') as source,
      COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as order_count
    FROM sales WHERE sale_date >= $1 AND sale_date <= $2
    GROUP BY source ORDER BY revenue DESC
  `, [start, end]);
  return result.rows;
}

async function fetchTopProducts(start, end) {
  const result = await pool.query(`
    SELECT p.id, p.name, p.sku,
      COALESCE(SUM(si.subtotal), 0) as total_revenue,
      COALESCE(SUM(si.quantity), 0) as total_quantity,
      COUNT(DISTINCT s.id) as order_count
    FROM sales_items si JOIN sales s ON s.id = si.sale_id JOIN products p ON p.id = si.product_id
    WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2
    GROUP BY p.id, p.name, p.sku ORDER BY total_revenue DESC LIMIT 10
  `, [start, end]);
  return result.rows;
}

async function fetchTopCustomers(start, end) {
  const result = await pool.query(`
    SELECT COALESCE(c.name, s.customer_name, 'Walk-in') as customer_name, c.id as customer_id,
      COALESCE(SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END), 0) as total_revenue,
      COUNT(CASE WHEN s.status = 'completed' THEN 1 END) as order_count,
      MAX(s.sale_date) as last_order_date
    FROM sales s LEFT JOIN customers c ON c.id = s.customer_id
    WHERE s.sale_date >= $1 AND s.sale_date <= $2
    GROUP BY c.id, c.name, s.customer_name
    HAVING SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END) > 0
    ORDER BY total_revenue DESC LIMIT 10
  `, [start, end]);
  return result.rows;
}

async function fetchExpenseTrend(start, end) {
  const diffDays = Math.ceil((new Date(end) - new Date(start)) / 86400000);
  const groupBy = diffDays > 90 ? 'month' : 'day';
  const result = await pool.query(`
    SELECT DATE_TRUNC($3, e.expense_date) as period, COALESCE(SUM(e.amount), 0) as total
    FROM expenses e WHERE e.expense_date >= $1 AND e.expense_date <= $2
    GROUP BY period ORDER BY period ASC
  `, [start, end.split(' ')[0], groupBy]);
  return { data: result.rows, group_by: groupBy };
}

async function fetchMLInsights() {
  const mlKey = process.env.ML_SERVICE_API_KEY;
  const response = await fetch('http://ml-service:5003/api/ml/insights', {
    headers: { 'X-API-Key': mlKey },
    signal: AbortSignal.timeout(10000),
  });
  return response.json();
}

async function fetchMLForecasts(daysAhead) {
  const mlKey = process.env.ML_SERVICE_API_KEY;
  const [revForecast, profitForecast] = await Promise.all([
    fetch(`http://ml-service:5003/api/ml/revenue-forecast?days_ahead=${daysAhead}`, { headers: { 'X-API-Key': mlKey }, signal: AbortSignal.timeout(10000) }).then(r => r.json()),
    fetch(`http://ml-service:5003/api/ml/profit-forecast?days_ahead=${daysAhead}`, { headers: { 'X-API-Key': mlKey }, signal: AbortSignal.timeout(10000) }).then(r => r.json()),
  ]);
  return { revenue_forecast: revForecast, profit_forecast: profitForecast };
}

// ─── Build full report data (reusable for endpoint + push) ──
export async function buildFullReport(daysAhead = 14) {
  const end = new Date().toISOString().split('T')[0];
  const start = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const endFull = end + ' 23:59:59';

  const [
    dashboard, stats, summary, revenueTrend, profitLoss,
    revenueBySource, topProducts, topCustomers, expenseTrend,
    mlInsights, mlForecasts
  ] = await Promise.allSettled([
    fetchDashboard(start, endFull),
    fetchStats(),
    fetchReportSummary(start, endFull),
    fetchRevenueTrend(start, endFull),
    fetchProfitLoss(start, endFull),
    fetchRevenueBySource(start, endFull),
    fetchTopProducts(start, endFull),
    fetchTopCustomers(start, endFull),
    fetchExpenseTrend(start, endFull),
    fetchMLInsights(),
    fetchMLForecasts(daysAhead),
  ]);

  const unwrap = (r) => r.status === 'fulfilled' ? r.value : { error: r.reason?.message || 'Failed to fetch' };

  return {
    timestamp: new Date().toISOString(),
    date_range: { start, end },
    sections: {
      dashboard: unwrap(dashboard),
      stats: unwrap(stats),
      reports: {
        summary: unwrap(summary),
        revenue_trend: unwrap(revenueTrend),
        profit_loss: unwrap(profitLoss),
        revenue_by_source: unwrap(revenueBySource),
        top_products: unwrap(topProducts),
        top_customers: unwrap(topCustomers),
        expense_trend: unwrap(expenseTrend),
      },
      ml: {
        insights: unwrap(mlInsights),
        forecasts: unwrap(mlForecasts),
      },
    },
  };
}

// ─── AI Command Center: Full Report (single endpoint) ───────
const fullReportLimiter = rateLimit({ windowMs: 60000, max: 5, standardHeaders: true, legacyHeaders: false, message: { error: 'Rate limit exceeded' } });

router.get('/ai-cc/full-report', fullReportLimiter, async (req, res) => {
  try {
    const { start, end } = getDateRange(req);
    const daysAhead = req.query.days_ahead || 14;

    const [
      dashboard, stats, summary, revenueTrend, profitLoss,
      revenueBySource, topProducts, topCustomers, expenseTrend,
      mlInsights, mlForecasts
    ] = await Promise.allSettled([
      fetchDashboard(start, end),
      fetchStats(),
      fetchReportSummary(start, end),
      fetchRevenueTrend(start, end),
      fetchProfitLoss(start, end),
      fetchRevenueBySource(start, end),
      fetchTopProducts(start, end),
      fetchTopCustomers(start, end),
      fetchExpenseTrend(start, end),
      fetchMLInsights(),
      fetchMLForecasts(daysAhead),
    ]);

    const unwrap = (r) => r.status === 'fulfilled' ? r.value : { error: r.reason?.message || 'Failed to fetch' };

    res.json({
      timestamp: new Date().toISOString(),
      date_range: { start, end: end.split(' ')[0] },
      sections: {
        dashboard: unwrap(dashboard),
        stats: unwrap(stats),
        reports: {
          summary: unwrap(summary),
          revenue_trend: unwrap(revenueTrend),
          profit_loss: unwrap(profitLoss),
          revenue_by_source: unwrap(revenueBySource),
          top_products: unwrap(topProducts),
          top_customers: unwrap(topCustomers),
          expense_trend: unwrap(expenseTrend),
        },
        ml: {
          insights: unwrap(mlInsights),
          forecasts: unwrap(mlForecasts),
        },
      },
    });
  } catch (error) {
    console.error('AI CC full-report error:', error);
    res.status(500).json({ error: 'Failed to fetch full report' });
  }
});

// ─── Aggregated Dashboard (1 call = semua KPI) ──────────────
router.get('/dashboard', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);

    // KPI stats
    const [totalProducts, inbound, outbound, lowStock] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM products'),
      pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'inbound' AND DATE(created_at) = CURRENT_DATE`),
      pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'outbound' AND DATE(created_at) = CURRENT_DATE`),
      pool.query('SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock'),
    ]);

    // Financials (P&L)
    const [rev, cogsResult, expResult] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(total_amount), 0) as revenue FROM sales WHERE status = 'completed' AND sale_date >= $1 AND sale_date <= $2`, [start, end]),
      pool.query(`SELECT COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as cogs FROM sales_items si JOIN sales s ON s.id = si.sale_id JOIN products p ON p.id = si.product_id WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2`, [start, end]),
      pool.query(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE expense_date >= $1 AND expense_date <= $2`, [start, end.split(' ')[0]]),
    ]);

    const revenue = Number.parseFloat(rev.rows[0].revenue);
    const cogs = Number.parseFloat(cogsResult.rows[0].cogs);
    const expenses = Number.parseFloat(expResult.rows[0].total);

    // Recent activity
    const activity = await pool.query(`
      SELECT sm.type, sm.quantity, sm.reference, sm.created_at, p.sku, p.name as product_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      ORDER BY sm.created_at DESC LIMIT 10
    `);

    // Warehouse zones
    const zones = await pool.query(`
      SELECT z.name, z.capacity,
        COALESCE(SUM(p.quantity), 0) as current_stock,
        ROUND((COALESCE(SUM(p.quantity), 0)::numeric / z.capacity * 100), 1) as utilization
      FROM warehouse_zones z
      LEFT JOIN products p ON z.id = p.zone_id
      GROUP BY z.id ORDER BY z.id
    `);

    res.json({
      timestamp: new Date().toISOString(),
      kpi: {
        totalProducts: Number.parseInt(totalProducts.rows[0].count),
        inboundToday: Number.parseInt(inbound.rows[0].total),
        outboundToday: Number.parseInt(outbound.rows[0].total),
        lowStockAlerts: Number.parseInt(lowStock.rows[0].count),
      },
      financials: {
        revenue,
        cogs,
        grossProfit: revenue - cogs,
        expenses,
        netIncome: revenue - cogs - expenses,
      },
      recentActivity: activity.rows,
      warehouse: zones.rows,
    });
  } catch (error) {
    console.error('External dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// ─── Stats ──────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [totalProducts, inbound, outbound, lowStock, categoryDist] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM products'),
      pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'inbound' AND DATE(created_at) = CURRENT_DATE`),
      pool.query(`SELECT COALESCE(SUM(quantity), 0) as total FROM stock_movements WHERE type = 'outbound' AND DATE(created_at) = CURRENT_DATE`),
      pool.query('SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock'),
      pool.query(`SELECT c.name, c.color, COUNT(p.id) as count, COALESCE(SUM(p.quantity), 0) as total_quantity FROM categories c LEFT JOIN products p ON c.id = p.category_id GROUP BY c.id, c.name, c.color ORDER BY count DESC`),
    ]);

    res.json({
      totalProducts: Number.parseInt(totalProducts.rows[0].count),
      inboundToday: Number.parseInt(inbound.rows[0].total),
      outboundToday: Number.parseInt(outbound.rows[0].total),
      lowStockAlerts: Number.parseInt(lowStock.rows[0].count),
      categoryDistribution: categoryDist.rows,
    });
  } catch (error) {
    console.error('External stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ─── Activity ───────────────────────────────────────────────
router.get('/activity', async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const result = await pool.query(`
      SELECT sm.id, sm.type, sm.quantity, sm.reference, sm.created_at,
        p.sku, p.name as product_name, c.name as category_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY sm.created_at DESC LIMIT $1
    `, [limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('External activity error:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// ─── Reports Summary ────────────────────────────────────────
router.get('/reports/summary', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);
    const result = await pool.query(`
      SELECT COUNT(*) as total_orders,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as total_revenue,
        COALESCE(AVG(CASE WHEN status = 'completed' THEN total_amount END), 0) as avg_order_value,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_orders
      FROM sales WHERE sale_date >= $1 AND sale_date <= $2
    `, [start, end]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('External report summary error:', error);
    res.status(500).json({ error: 'Failed to fetch report summary' });
  }
});

// ─── Revenue Trend ──────────────────────────────────────────
router.get('/reports/revenue-trend', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);
    const diffDays = Math.ceil((new Date(end) - new Date(start)) / 86400000);
    let groupBy = req.query.group_by || (diffDays > 180 ? 'month' : diffDays > 90 ? 'week' : 'day');
    if (!['day', 'week', 'month'].includes(groupBy)) groupBy = 'day';

    const result = await pool.query(`
      SELECT DATE_TRUNC($3, s.sale_date) as period,
        COALESCE(SUM(CASE WHEN s.status = 'completed' THEN s.total_amount ELSE 0 END), 0) as revenue,
        COUNT(CASE WHEN s.status = 'completed' THEN 1 END) as order_count
      FROM sales s WHERE s.sale_date >= $1 AND s.sale_date <= $2
      GROUP BY period ORDER BY period ASC
    `, [start, end, groupBy]);

    res.json({ data: result.rows, group_by: groupBy });
  } catch (error) {
    console.error('External revenue trend error:', error);
    res.status(500).json({ error: 'Failed to fetch revenue trend' });
  }
});

// ─── Profit & Loss ──────────────────────────────────────────
router.get('/reports/profit-loss', async (req, res) => {
  try {
    const { start, end } = getDateRange(req);

    const [rev, cogsResult, expenseResult] = await Promise.all([
      pool.query(`SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as orders FROM sales WHERE status = 'completed' AND sale_date >= $1 AND sale_date <= $2`, [start, end]),
      pool.query(`SELECT COALESCE(SUM(si.quantity * COALESCE(p.cost_price, 0)), 0) as cogs FROM sales_items si JOIN sales s ON s.id = si.sale_id JOIN products p ON p.id = si.product_id WHERE s.status = 'completed' AND s.sale_date >= $1 AND s.sale_date <= $2`, [start, end]),
      pool.query(`SELECT ec.name, ec.code, COALESCE(SUM(e.amount), 0) as amount FROM expense_categories ec LEFT JOIN expenses e ON e.category_id = ec.id AND e.expense_date >= $1 AND e.expense_date <= $2 GROUP BY ec.id, ec.name, ec.code ORDER BY amount DESC`, [start, end.split(' ')[0]]),
    ]);

    const revenue = Number.parseFloat(rev.rows[0].revenue);
    const cogs = Number.parseFloat(cogsResult.rows[0].cogs);
    const expenses = expenseResult.rows.reduce((sum, e) => sum + Number.parseFloat(e.amount), 0);
    const grossProfit = revenue - cogs;
    const netIncome = grossProfit - expenses;

    res.json({
      revenue, cogs, gross_profit: grossProfit, expenses, net_income: netIncome,
      gross_margin: revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : 0,
      net_margin: revenue > 0 ? ((netIncome / revenue) * 100).toFixed(1) : 0,
      expense_breakdown: expenseResult.rows,
    });
  } catch (error) {
    console.error('External P&L error:', error);
    res.status(500).json({ error: 'Failed to fetch profit-loss data' });
  }
});

// ─── ML Insights (proxy to ML service) ─────────────────────
router.get('/ml/insights', async (_req, res) => {
  try {
    const mlKey = process.env.ML_SERVICE_API_KEY;
    const response = await fetch('http://ml-service:5003/api/ml/insights', {
      headers: { 'X-API-Key': mlKey },
    });
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('External ML insights error:', error);
    res.status(500).json({ error: 'Failed to fetch ML insights' });
  }
});

// ─── ML Forecasts (combined revenue + profit) ───────────────
router.get('/ml/forecasts', async (req, res) => {
  try {
    const mlKey = process.env.ML_SERVICE_API_KEY;
    const daysAhead = req.query.days_ahead || 14;
    const [revForecast, profitForecast] = await Promise.all([
      fetch(`http://ml-service:5003/api/ml/revenue-forecast?days_ahead=${daysAhead}`, { headers: { 'X-API-Key': mlKey } }).then(r => r.json()),
      fetch(`http://ml-service:5003/api/ml/profit-forecast?days_ahead=${daysAhead}`, { headers: { 'X-API-Key': mlKey } }).then(r => r.json()),
    ]);

    res.json({ revenue_forecast: revForecast, profit_forecast: profitForecast });
  } catch (error) {
    console.error('External ML forecasts error:', error);
    res.status(500).json({ error: 'Failed to fetch ML forecasts' });
  }
});

export default router;
