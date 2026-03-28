import { useState, useEffect } from 'react'
import {
  FileText, TrendingUp, TrendingDown, ShoppingCart, Package,
  DollarSign, Minus, Plus, Edit2, Trash2, Lock, Unlock, Calendar,
  Brain, ChevronRight
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import API from '../api'
import { formatCurrency } from '../utils/formatting'
import ExpenseForm from './ExpenseForm'

const SOURCE_COLORS = {
  TikTok: '#00F2EA', Shopee: '#EE4D2D', Instagram: '#E1306C',
  Facebook: '#1877F2', WhatsApp: '#25D366', 'Walk-in': '#8492A6', Other: '#6C5CE7',
}

const PRESETS = [
  { key: '7d', label: '7 Hari', days: 7 },
  { key: '30d', label: '30 Hari', days: 30 },
  { key: '90d', label: '90 Hari', days: 90 },
]

const TABS = [
  { key: 'overview', label: 'Ringkasan', icon: FileText },
  { key: 'revenue', label: 'Pendapatan', icon: TrendingUp },
  { key: 'expenses', label: 'Pengeluaran', icon: Minus },
  { key: 'periods', label: 'Tutup Buku', icon: Lock },
]

function toDateStr(d) { return d.toISOString().split('T')[0] }
function fmtDate(d) { return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) }
function fmtDateFull(d) { return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) }

export default function FinancialReportPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [preset, setPreset] = useState('30d')
  const [startDate, setStartDate] = useState(toDateStr(new Date(Date.now() - 30 * 86400000)))
  const [endDate, setEndDate] = useState(toDateStr(new Date()))
  const [loading, setLoading] = useState(true)

  // Data states
  const [pnl, setPnl] = useState(null)
  const [summary, setSummary] = useState(null)
  const [trend, setTrend] = useState([])
  const [sources, setSources] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [topCustomers, setTopCustomers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [expensePagination, setExpensePagination] = useState({ page: 1, totalPages: 1 })
  const [expenseTrend, setExpenseTrend] = useState([])
  const [periods, setPeriods] = useState([])
  const [profitForecast, setProfitForecast] = useState(null)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [editExpense, setEditExpense] = useState(null)

  useEffect(() => { fetchAll() }, [startDate, endDate])

  const handlePreset = (p) => {
    setPreset(p.key)
    setEndDate(toDateStr(new Date()))
    setStartDate(toDateStr(new Date(Date.now() - p.days * 86400000)))
  }

  const fetchAll = async () => {
    setLoading(true)
    const results = await Promise.allSettled([
      API.getProfitLoss(startDate, endDate),
      API.getReportSummary(startDate, endDate),
      API.getRevenueTrend(startDate, endDate),
      API.getRevenueBySource(startDate, endDate),
      API.getTopProducts(startDate, endDate),
      API.getTopCustomers(startDate, endDate),
      API.getExpenses({ start_date: startDate, end_date: endDate, limit: 50 }),
      API.getExpenseTrend(startDate, endDate),
      API.getPeriods(),
      API.getMLProfitForecast(14),
    ])
    if (results[0].status === 'fulfilled') setPnl(results[0].value)
    if (results[1].status === 'fulfilled') setSummary(results[1].value)
    if (results[2].status === 'fulfilled') setTrend(results[2].value.data || [])
    if (results[3].status === 'fulfilled') setSources(results[3].value || [])
    if (results[4].status === 'fulfilled') setTopProducts(results[4].value || [])
    if (results[5].status === 'fulfilled') setTopCustomers(results[5].value || [])
    if (results[6].status === 'fulfilled') {
      setExpenses(results[6].value.data || [])
      setExpensePagination(results[6].value.pagination || {})
    }
    if (results[7].status === 'fulfilled') setExpenseTrend(results[7].value.data || [])
    if (results[8].status === 'fulfilled') setPeriods(results[8].value || [])
    if (results[9].status === 'fulfilled') setProfitForecast(results[9].value)
    setLoading(false)
  }

  const handleDeleteExpense = async (id) => {
    if (!confirm('Hapus pengeluaran ini?')) return
    try { await API.deleteExpense(id); fetchAll() } catch (e) { alert('Gagal: ' + e.message) }
  }

  const handleClosePeriod = async (type) => {
    let start, end, code
    const now = new Date()
    if (type === 'daily') {
      start = end = toDateStr(now)
      code = start
    } else if (type === 'monthly') {
      start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
      end = toDateStr(now)
      code = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    } else {
      start = `${now.getFullYear()}-01-01`
      end = toDateStr(now)
      code = `${now.getFullYear()}`
    }

    if (!confirm(`Tutup buku ${type} (${code})?\nPeriode: ${start} s/d ${end}`)) return
    try {
      await API.closePeriod({ period_type: type, period_code: code, start_date: start, end_date: end, closed_by: 'Owner' })
      fetchAll()
    } catch (e) { alert('Gagal: ' + e.message) }
  }

  const handleReopenPeriod = async (id) => {
    if (!confirm('Buka kembali periode ini?')) return
    try { await API.reopenPeriod(id); fetchAll() } catch (e) { alert('Gagal: ' + e.message) }
  }

  if (loading) {
    return <div className="page-content"><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', color: 'var(--text-secondary)' }}>Memuat laporan keuangan...</div></div>
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title"><FileText size={28} /> Laporan Keuangan</h1>
          <p className="page-subtitle">Pendapatan, pengeluaran, laba rugi & tutup buku</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="fin-tabs">
        {TABS.map(t => {
          const Icon = t.icon
          return (
            <button key={t.key} className={`fin-tab ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
              <Icon size={16} /> {t.label}
            </button>
          )
        })}
      </div>

      {/* Date Filter (except periods tab) */}
      {activeTab !== 'periods' && (
        <div className="date-filter-bar">
          <div className="date-presets-row">
            {PRESETS.map(p => (
              <button key={p.key} className={`date-preset-btn ${preset === p.key ? 'active' : ''}`} onClick={() => handlePreset(p)}>{p.label}</button>
            ))}
          </div>
          <div className="date-custom">
            <input type="date" value={startDate} onChange={e => { setPreset(''); setStartDate(e.target.value) }} />
            <span>—</span>
            <input type="date" value={endDate} onChange={e => { setPreset(''); setEndDate(e.target.value) }} />
          </div>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'revenue' && renderRevenue()}
      {activeTab === 'expenses' && renderExpenses()}
      {activeTab === 'periods' && renderPeriods()}

      {/* Expense Form Modal */}
      {showExpenseForm && (
        <ExpenseForm
          expense={editExpense}
          onClose={() => { setShowExpenseForm(false); setEditExpense(null) }}
          onSaved={() => { setShowExpenseForm(false); setEditExpense(null); fetchAll() }}
        />
      )}
    </div>
  )

  // ─── TAB 1: OVERVIEW (P&L) ─────────────────────────────────
  function renderOverview() {
    if (!pnl) return <Empty msg="Belum ada data" />
    const isProfit = pnl.net_income >= 0
    return (
      <>
        {/* P&L Summary Cards */}
        <div className="pnl-grid">
          <PnlCard label="Pendapatan" value={formatCurrency(pnl.revenue)} color="var(--green)" icon={<TrendingUp size={18} />} sub={`${pnl.completed_orders} pesanan`} />
          <PnlCard label="HPP (COGS)" value={formatCurrency(pnl.cogs)} color="var(--orange)" icon={<Package size={18} />} sub={`Margin ${pnl.gross_margin}%`} />
          <PnlCard label="Laba Kotor" value={formatCurrency(pnl.gross_profit)} color="var(--blue)" icon={<DollarSign size={18} />} />
          <PnlCard label="Pengeluaran" value={formatCurrency(pnl.expenses)} color="var(--red)" icon={<Minus size={18} />} />
          <PnlCard label="Laba Bersih" value={formatCurrency(pnl.net_income)} color={isProfit ? 'var(--green)' : 'var(--red)'} icon={isProfit ? <TrendingUp size={18} /> : <TrendingDown size={18} />} sub={`Margin ${pnl.net_margin}%`} highlight />
        </div>

        {/* P&L Statement */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><div><div className="card-title">Laporan Laba Rugi</div><div className="card-subtitle">{fmtDateFull(startDate)} — {fmtDateFull(endDate)}</div></div></div>
          <div className="pnl-statement">
            <PnlRow label="Pendapatan Penjualan" value={pnl.revenue} bold />
            <PnlRow label="Harga Pokok Penjualan (HPP)" value={-pnl.cogs} indent />
            <PnlRow label="Laba Kotor" value={pnl.gross_profit} bold line />
            <div className="pnl-section-title">Biaya Operasional</div>
            {pnl.expense_breakdown?.filter(e => parseFloat(e.amount) > 0).map((e, i) => (
              <PnlRow key={i} label={e.name} value={-parseFloat(e.amount)} indent color={e.color} />
            ))}
            <PnlRow label="Total Biaya Operasional" value={-pnl.expenses} bold />
            <PnlRow label="Laba Bersih" value={pnl.net_income} bold line highlight={pnl.net_income >= 0} />
          </div>
        </div>

        {/* AI Profit Forecast */}
        {profitForecast?.predictions?.length > 0 && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Brain size={18} /> Prediksi Laba Rugi (AI)</div>
                <div className="card-subtitle">Forecast 14 hari ke depan</div>
              </div>
              <span className={`confidence-badge ${profitForecast.trend === 'profit' ? 'high' : 'low'}`}>
                {profitForecast.trend === 'profit' ? 'Diprediksi Laba' : 'Diprediksi Rugi'}
              </span>
            </div>
            <div className="forecast-stats" style={{ marginBottom: 16 }}>
              <div className="forecast-stat">
                <div className="forecast-stat-value" style={{ color: 'var(--green)' }}>{formatCurrency(profitForecast.total_revenue)}</div>
                <div className="forecast-stat-label">Prediksi Revenue</div>
              </div>
              <div className="forecast-stat">
                <div className="forecast-stat-value" style={{ color: 'var(--red)' }}>{formatCurrency(profitForecast.total_expenses)}</div>
                <div className="forecast-stat-label">Prediksi Expenses</div>
              </div>
              <div className="forecast-stat">
                <div className="forecast-stat-value" style={{ color: profitForecast.total_profit >= 0 ? 'var(--green)' : 'var(--red)' }}>{formatCurrency(profitForecast.total_profit)}</div>
                <div className="forecast-stat-label">Prediksi Laba Bersih</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={profitForecast.predictions}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickFormatter={fmtDate} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => formatCurrency(v)} />
                <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                <Line type="monotone" dataKey="revenue" stroke="var(--green)" strokeWidth={2} dot={false} name="Revenue" />
                <Line type="monotone" dataKey="expense" stroke="var(--red)" strokeWidth={2} dot={false} name="Expense" />
                <Line type="monotone" dataKey="profit" stroke="var(--accent)" strokeWidth={2.5} strokeDasharray="6 3" dot={false} name="Profit" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </>
    )
  }

  // ─── TAB 2: REVENUE ────────────────────────────────────────
  function renderRevenue() {
    return (
      <>
        {summary && (
          <div className="report-summary-grid">
            <SummaryCard icon={<TrendingUp size={20} />} label="Total Pendapatan" value={formatCurrency(summary.total_revenue)} sub={`${summary.completed_orders} selesai`} color="var(--green)" />
            <SummaryCard icon={<ShoppingCart size={20} />} label="Total Pesanan" value={summary.total_orders} sub={`${summary.pending_orders || 0} pending`} color="var(--blue)" />
            <SummaryCard icon={<DollarSign size={20} />} label="Rata-rata" value={formatCurrency(summary.avg_order_value)} sub="per transaksi" color="var(--accent)" />
            <SummaryCard icon={<Package size={20} />} label="Terlaris" value={summary.top_product?.name?.split(' ').slice(0, 3).join(' ') || '-'} sub={summary.top_product ? formatCurrency(summary.top_product.revenue) : ''} color="var(--orange)" />
          </div>
        )}
        <div className="card animate-in delay-1" style={{ marginBottom: 24 }}>
          <div className="card-header"><div><div className="card-title">Tren Pendapatan</div></div></div>
          {trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trend.map(t => ({ ...t, revenue: Number(t.revenue), date: fmtDate(t.period) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => [formatCurrency(v), 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="var(--accent)" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <Empty msg="Belum ada data penjualan" />}
        </div>
        <div className="charts-row" style={{ marginBottom: 24 }}>
          <div className="card">
            <div className="card-header"><div><div className="card-title">Per Marketplace</div></div></div>
            {sources.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={sources.map(s => ({ ...s, revenue: Number(s.revenue) }))} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="source" stroke="var(--text-muted)" fontSize={12} width={90} />
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => [formatCurrency(v), 'Revenue']} />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>{sources.map((s, i) => <Cell key={i} fill={SOURCE_COLORS[s.source] || '#6C5CE7'} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <Empty msg="Belum ada data" />}
          </div>
          <div className="card">
            <div className="card-header"><div><div className="card-title">Distribusi</div></div></div>
            {sources.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={sources.map(s => ({ name: s.source, value: Number(s.revenue) }))} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value">
                    {sources.map((s, i) => <Cell key={i} fill={SOURCE_COLORS[s.source] || '#6C5CE7'} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => formatCurrency(v)} />
                  <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : <Empty msg="Belum ada data" />}
          </div>
        </div>
        <div className="charts-row">
          <div className="card">
            <div className="card-header"><div><div className="card-title">Produk Terlaris</div></div></div>
            {topProducts.length > 0 ? (
              <table className="data-table"><thead><tr><th>#</th><th>Produk</th><th>Pendapatan</th><th>Qty</th></tr></thead>
              <tbody>{topProducts.map((p, i) => (
                <tr key={p.id}><td style={{ fontWeight: 700, color: i < 3 ? 'var(--orange)' : 'var(--text-muted)' }}>{i+1}</td>
                <td><div style={{ fontWeight: 500, fontSize: 13 }}>{p.name}</div></td>
                <td style={{ fontWeight: 600, color: 'var(--green)' }}>{formatCurrency(p.total_revenue)}</td><td>{p.total_quantity}</td></tr>
              ))}</tbody></table>
            ) : <Empty msg="Belum ada data" />}
          </div>
          <div className="card">
            <div className="card-header"><div><div className="card-title">Top Customer</div></div></div>
            {topCustomers.length > 0 ? (
              <table className="data-table"><thead><tr><th>#</th><th>Customer</th><th>Total</th><th>Order</th></tr></thead>
              <tbody>{topCustomers.map((c, i) => (
                <tr key={i}><td style={{ fontWeight: 700, color: i < 3 ? 'var(--accent-light)' : 'var(--text-muted)' }}>{i+1}</td>
                <td style={{ fontWeight: 500 }}>{c.customer_name}</td>
                <td style={{ fontWeight: 600, color: 'var(--green)' }}>{formatCurrency(c.total_revenue)}</td><td>{c.order_count}</td></tr>
              ))}</tbody></table>
            ) : <Empty msg="Belum ada data" />}
          </div>
        </div>
      </>
    )
  }

  // ─── TAB 3: EXPENSES ───────────────────────────────────────
  function renderExpenses() {
    const expenseSummary = pnl?.expense_breakdown?.filter(e => parseFloat(e.amount) > 0) || []
    return (
      <>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <button className="btn-primary" onClick={() => { setEditExpense(null); setShowExpenseForm(true) }}>
            <Plus size={16} /> Tambah Pengeluaran
          </button>
        </div>

        {/* Expense summary by category */}
        {expenseSummary.length > 0 && (
          <div className="charts-row" style={{ marginBottom: 24 }}>
            <div className="card">
              <div className="card-header"><div><div className="card-title">Per Kategori</div></div></div>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={expenseSummary.map(e => ({ name: e.name, value: parseFloat(e.amount) }))} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value">
                    {expenseSummary.map((e, i) => <Cell key={i} fill={e.color || '#6C5CE7'} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => formatCurrency(v)} />
                  <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <div className="card-header"><div><div className="card-title">Tren Pengeluaran</div></div></div>
              {expenseTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={expenseTrend.map(t => ({ date: fmtDate(t.period), total: Number(t.total) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => [formatCurrency(v), 'Pengeluaran']} />
                    <Line type="monotone" dataKey="total" stroke="var(--red)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <Empty msg="Belum ada data tren" />}
            </div>
          </div>
        )}

        {/* Expense Table */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Daftar Pengeluaran</div><div className="card-subtitle">{expensePagination.total || 0} transaksi</div></div>
          </div>
          {expenses.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead><tr><th>Tanggal</th><th>Kategori</th><th>Jumlah</th><th>Keterangan</th><th>Ref</th><th>Aksi</th></tr></thead>
                <tbody>
                  {expenses.map(e => (
                    <tr key={e.id}>
                      <td style={{ fontSize: 12 }}>{fmtDateFull(e.expense_date)}</td>
                      <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 3, background: e.category_color || 'var(--accent)', flexShrink: 0 }} />
                        {e.category_name}
                      </span></td>
                      <td style={{ fontWeight: 600, color: 'var(--red)' }}>{formatCurrency(e.amount)}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.description || '-'}</td>
                      <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{e.reference || '-'}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon" onClick={() => { setEditExpense(e); setShowExpenseForm(true) }}><Edit2 size={14} /></button>
                          <button className="btn-icon btn-danger" onClick={() => handleDeleteExpense(e.id)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty msg="Belum ada pengeluaran. Klik 'Tambah Pengeluaran' untuk memulai." />}
        </div>
      </>
    )
  }

  // ─── TAB 4: PERIOD CLOSE ───────────────────────────────────
  function renderPeriods() {
    return (
      <>
        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => handleClosePeriod('daily')}><Calendar size={16} /> Tutup Harian</button>
          <button className="btn-primary" style={{ background: 'var(--blue)' }} onClick={() => handleClosePeriod('monthly')}><Calendar size={16} /> Tutup Bulanan</button>
          <button className="btn-primary" style={{ background: 'var(--orange)', color: 'var(--bg-primary)' }} onClick={() => handleClosePeriod('yearly')}><Calendar size={16} /> Tutup Tahunan</button>
        </div>

        <div className="card">
          <div className="card-header"><div><div className="card-title">Riwayat Tutup Buku</div><div className="card-subtitle">{periods.length} periode</div></div></div>
          {periods.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead><tr><th>Periode</th><th>Tipe</th><th>Revenue</th><th>HPP</th><th>Expenses</th><th>Laba Bersih</th><th>Status</th><th>Aksi</th></tr></thead>
                <tbody>
                  {periods.map(p => {
                    const isProfit = parseFloat(p.net_income) >= 0
                    return (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 600, fontSize: 13 }}>{p.period_code}</td>
                        <td><span className={`status-badge ${p.period_type}`} style={{
                          background: p.period_type === 'daily' ? 'var(--green-dim)' : p.period_type === 'monthly' ? 'var(--blue-dim)' : 'var(--orange-dim)',
                          color: p.period_type === 'daily' ? 'var(--green)' : p.period_type === 'monthly' ? 'var(--blue)' : 'var(--orange)'
                        }}>{p.period_type}</span></td>
                        <td style={{ color: 'var(--green)' }}>{formatCurrency(p.total_revenue)}</td>
                        <td>{formatCurrency(p.total_cogs)}</td>
                        <td style={{ color: 'var(--red)' }}>{formatCurrency(p.total_expenses)}</td>
                        <td style={{ fontWeight: 700, color: isProfit ? 'var(--green)' : 'var(--red)' }}>{formatCurrency(p.net_income)}</td>
                        <td>
                          <span style={{
                            padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                            background: p.status === 'closed' ? 'var(--accent-dim)' : p.status === 'locked' ? 'var(--red-dim)' : 'var(--green-dim)',
                            color: p.status === 'closed' ? 'var(--accent)' : p.status === 'locked' ? 'var(--red)' : 'var(--green)',
                          }}>
                            {p.status === 'closed' ? 'Ditutup' : p.status === 'locked' ? 'Terkunci' : 'Terbuka'}
                          </span>
                        </td>
                        <td>
                          {p.status === 'closed' && (
                            <button className="btn-icon" onClick={() => handleReopenPeriod(p.id)} title="Buka Kembali"><Unlock size={14} /></button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : <Empty msg="Belum ada periode yang ditutup. Klik tombol di atas untuk tutup buku." />}
        </div>
      </>
    )
  }
}

// ─── Sub Components ──────────────────────────────────────────

function PnlCard({ label, value, color, icon, sub, highlight }) {
  return (
    <div className={`pnl-card ${highlight ? 'highlight' : ''}`}>
      <div className="pnl-card-icon" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>{icon}</div>
      <div><div className="pnl-card-label">{label}</div><div className="pnl-card-value" style={{ color }}>{value}</div>{sub && <div className="pnl-card-sub">{sub}</div>}</div>
    </div>
  )
}

function PnlRow({ label, value, bold, indent, line, highlight, color }) {
  return (
    <div className={`pnl-row ${bold ? 'bold' : ''} ${line ? 'line' : ''} ${highlight ? 'highlight' : ''}`}>
      <span style={{ paddingLeft: indent ? 16 : 0, display: 'flex', alignItems: 'center', gap: 6 }}>
        {color && <span style={{ width: 6, height: 6, borderRadius: 2, background: color, flexShrink: 0 }} />}
        {label}
      </span>
      <span style={{ color: value < 0 ? 'var(--red)' : value > 0 ? 'var(--green)' : 'var(--text-secondary)', fontWeight: bold ? 700 : 600, whiteSpace: 'nowrap' }}>
        {value < 0 && '− '}{formatCurrency(Math.abs(value))}
      </span>
    </div>
  )
}

function SummaryCard({ icon, label, value, sub, color }) {
  return (
    <div className="report-stat-card">
      <div className="report-stat-icon" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>{icon}</div>
      <div><div className="report-stat-label">{label}</div><div className="report-stat-value">{value}</div><div className="report-stat-sub">{sub}</div></div>
    </div>
  )
}

function Empty({ msg }) {
  return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>{msg}</div>
}
