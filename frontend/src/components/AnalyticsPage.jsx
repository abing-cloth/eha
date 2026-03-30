import { useState, useEffect } from 'react'
import {
  Brain, TrendingUp, TrendingDown, AlertTriangle, Target,
  ShieldAlert, Lightbulb, Package, BarChart3, RefreshCw
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import API from '../api'
import { formatCurrency } from '../utils/formatting'
import AiChat from './AiChat'

const STRATEGY_ICONS = {
  growth: { icon: TrendingUp, color: 'var(--green)', bg: 'var(--green-dim)' },
  risk: { icon: ShieldAlert, color: 'var(--red)', bg: 'var(--red-dim)' },
  revenue: { icon: Target, color: 'var(--accent)', bg: 'var(--accent-dim)' },
  efficiency: { icon: Lightbulb, color: 'var(--orange)', bg: 'var(--orange-dim)' },
}

const PRIORITY_COLORS = {
  high: { color: 'var(--red)', bg: 'var(--red-dim)' },
  medium: { color: 'var(--orange)', bg: 'var(--orange-dim)' },
  low: { color: 'var(--text-secondary)', bg: 'rgba(74,85,104,0.15)' },
}

export default function AnalyticsPage() {
  const [forecast, setForecast] = useState(null)
  const [demandTop, setDemandTop] = useState(null)
  const [anomalies, setAnomalies] = useState(null)
  const [optimization, setOptimization] = useState(null)
  const [reorder, setReorder] = useState(null)
  const [strategy, setStrategy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    const results = await Promise.allSettled([
      API.getRevenueForecast(14, 90),
      API.getMLDemandTop(),
      API.getMLAnomalies(30),
      API.getMLOptimize(30),
      API.getMLReorderAll(7),
      API.getMLStrategy(),
    ])
    if (results[0].status === 'fulfilled') setForecast(results[0].value)
    if (results[1].status === 'fulfilled') setDemandTop(results[1].value)
    if (results[2].status === 'fulfilled') setAnomalies(results[2].value)
    if (results[3].status === 'fulfilled') setOptimization(results[3].value)
    if (results[4].status === 'fulfilled') setReorder(results[4].value)
    if (results[5].status === 'fulfilled') setStrategy(results[5].value)
    setLoading(false)
    setRefreshing(false)
  }

  const handleRefresh = () => { setRefreshing(true); fetchAll() }
  const fmtDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })

  if (loading) {
    return (
      <div className="page-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
          <Brain size={24} style={{ marginRight: 10, animation: 'spin 2s linear infinite' }} />
          Menganalisis data dengan AI...
        </div>
      </div>
    )
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title"><BarChart3 size={28} /> Analytics AI</h1>
          <p className="page-subtitle">Analisis cerdas & rekomendasi strategi bisnis menggunakan Machine Learning</p>
        </div>
        <button className="btn-primary" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'spinning' : ''} />
          {refreshing ? 'Menganalisis...' : 'Refresh Analisis'}
        </button>
      </div>

      {/* AI Chat Assistant */}
      <div className="analytics-section">
        <SectionHeader icon={<Brain size={20} />} title="AI Chat Assistant" subtitle="Tanya jawab dengan Claude AI tentang data inventori Anda" />
        <AiChat />
      </div>

      {/* AI Strategy Summary */}
      {strategy && (
        <div className="analytics-section">
          <SectionHeader icon={<Brain size={20} />} title="Strategi Bisnis AI" subtitle="Rekomendasi otomatis berdasarkan analisis semua data" />

          {/* KPI Cards */}
          <div className="analytics-kpi-grid">
            <KpiCard label="Strategi Prioritas Tinggi" value={strategy.summary?.high_priority || 0} color="var(--red)" />
            <KpiCard label="Peluang Pertumbuhan" value={strategy.summary?.growth_opportunities || 0} color="var(--green)" />
            <KpiCard label="Peringatan Risiko" value={strategy.summary?.risk_alerts || 0} color="var(--orange)" />
            <KpiCard label="Tips Efisiensi" value={strategy.summary?.efficiency_tips || 0} color="var(--blue)" />
          </div>

          {/* Strategy Cards */}
          <div className="strategy-list">
            {(strategy.strategies || []).map((s, i) => {
              const cfg = STRATEGY_ICONS[s.type] || STRATEGY_ICONS.growth
              const Icon = cfg.icon
              const pcfg = PRIORITY_COLORS[s.priority] || PRIORITY_COLORS.low
              return (
                <div key={i} className="strategy-card">
                  <div className="strategy-icon" style={{ background: cfg.bg, color: cfg.color }}>
                    <Icon size={18} />
                  </div>
                  <div className="strategy-content">
                    <div className="strategy-title">{s.title}</div>
                    <div className="strategy-desc">{s.description}</div>
                    <div className="strategy-action">
                      <span className="strategy-action-badge" style={{ background: pcfg.bg, color: pcfg.color }}>
                        {s.priority.toUpperCase()}
                      </span>
                      <span style={{ color: 'var(--accent-light)', fontSize: 12 }}>{s.action}</span>
                    </div>
                  </div>
                </div>
              )
            })}
            {(!strategy.strategies || strategy.strategies.length === 0) && (
              <Empty msg="Belum cukup data untuk menghasilkan strategi. Tambahkan data penjualan dan stok." />
            )}
          </div>
        </div>
      )}

      {/* Revenue Forecast */}
      <div className="analytics-section">
        <SectionHeader icon={<TrendingUp size={20} />} title="Prediksi Revenue" subtitle="Forecast pendapatan 14 hari ke depan" badge={forecast?.confidence} />
        {forecast?.predictions?.length > 0 ? (
          <>
            <div className="forecast-stats">
              <ForecastStat label="Total Prediksi 14 Hari" value={formatCurrency(forecast.total_predicted_revenue)} color="var(--accent)" />
              <ForecastStat label="Rata-rata Harian (Prediksi)" value={formatCurrency(forecast.avg_daily_predicted)} color="var(--green)" />
              <ForecastStat label="Rata-rata Harian (Historis)" value={formatCurrency(forecast.avg_daily_historical)} color="var(--blue)" />
              <ForecastStat label="Tren" value={forecast.trend === 'up' ? 'Naik' : 'Turun'} color={forecast.trend === 'up' ? 'var(--green)' : 'var(--red)'}
                icon={forecast.trend === 'up' ? <TrendingUp size={18} /> : <TrendingDown size={18} />} />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={[
                ...(forecast.historical || []).map(h => ({ date: fmtDate(h.date), Historis: h.revenue })),
                ...forecast.predictions.map(p => ({ date: fmtDate(p.date), Prediksi: p.predicted_revenue })),
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={v => formatCurrency(v)} />
                <Line type="monotone" dataKey="Historis" stroke="var(--accent)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Prediksi" stroke="var(--cyan)" strokeWidth={2} strokeDasharray="6 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </>
        ) : <Empty msg={forecast?.message || 'Butuh minimal 7 hari data penjualan untuk prediksi'} />}
      </div>

      {/* Demand Forecast */}
      <div className="analytics-section">
        <SectionHeader icon={<Package size={20} />} title="Prediksi Demand Produk" subtitle="Forecast demand 7 hari ke depan untuk produk paling aktif" />
        {demandTop?.products?.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Stok Saat Ini</th>
                  <th>Min Stok</th>
                  <th>Outbound 90hr</th>
                  <th>Prediksi Demand/Hari</th>
                  <th>Akurasi</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {demandTop.products.map((p, i) => {
                  const isLow = p.current_stock <= p.min_stock
                  return (
                    <tr key={i}>
                      <td>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{p.product_name}</div>
                      </td>
                      <td style={{ fontWeight: 600, color: isLow ? 'var(--red)' : 'var(--text-primary)' }}>{p.current_stock} <span style={{ fontSize: '10px', fontWeight: 400, color: 'var(--text-secondary)' }}>{(p.product_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}</span></td>
                      <td>{p.min_stock}</td>
                      <td>{p.total_outbound_90d}</td>
                      <td style={{ fontWeight: 600, color: 'var(--accent-light)' }}>{p.avg_daily_demand}</td>
                      <td><span className={`confidence-badge ${p.confidence}`}>{p.confidence}</span></td>
                      <td>
                        {isLow ? (
                          <span className="status-badge" style={{ background: 'var(--red-dim)', color: 'var(--red)' }}>Stok Rendah</span>
                        ) : (
                          <span className="status-badge" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}>Aman</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : <Empty msg="Belum ada data pergerakan stok untuk prediksi demand" />}
      </div>

      {/* Anomaly Detection + Optimization side by side */}
      <div className="charts-row" style={{ marginBottom: 24 }}>
        {/* Anomalies */}
        <div className="analytics-section" style={{ margin: 0 }}>
          <SectionHeader icon={<AlertTriangle size={20} />} title="Deteksi Anomali" subtitle={`${anomalies?.anomalies_detected || 0} anomali dari ${anomalies?.total_movements || 0} pergerakan`} />
          {anomalies?.anomalies?.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead><tr><th>Produk</th><th>Tipe</th><th>Qty</th><th>Normal</th><th>Severity</th></tr></thead>
                <tbody>
                  {anomalies.anomalies.slice(0, 10).map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontSize: 13, fontWeight: 500 }}>{a.product_name}</td>
                      <td><span className={`status-badge ${a.type}`}>{a.type === 'inbound' ? 'Masuk' : 'Keluar'}</span></td>
                      <td style={{ fontWeight: 600 }}>{a.quantity}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.expected_range}</td>
                      <td><span className={`severity-badge ${a.severity}`}>{a.severity}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty msg="Tidak ada anomali terdeteksi" />}
        </div>

        {/* Optimization */}
        <div className="analytics-section" style={{ margin: 0 }}>
          <SectionHeader icon={<Target size={20} />} title="Optimasi Inventori" subtitle={`${optimization?.total_recommendations || 0} rekomendasi`} />
          {optimization?.total_recommendations > 0 ? (
            <>
              <div className="analytics-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
                <KpiCard label="Urgent" value={optimization.summary?.high_priority_count || 0} color="var(--red)" />
                <KpiCard label="Segera" value={optimization.summary?.medium_priority_count || 0} color="var(--orange)" />
                <KpiCard label="Rendah" value={optimization.summary?.low_priority_count || 0} color="var(--text-muted)" />
              </div>
              <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                {[...(optimization.high_priority || []), ...(optimization.medium_priority || [])].slice(0, 8).map((r, i) => {
                  const pcfg = PRIORITY_COLORS[r.priority]
                  return (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                      background: 'var(--bg-elevated)', borderRadius: 8, marginBottom: 6, fontSize: 13
                    }}>
                      <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700, background: pcfg.bg, color: pcfg.color, textTransform: 'uppercase' }}>{r.priority}</span>
                      <span style={{ flex: 1, fontWeight: 500 }}>{r.product_name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        {r.action === 'reorder_urgent' ? 'Reorder Segera' : r.action === 'reorder_soon' ? 'Reorder Segera' : 'Kurangi Stok'}
                      </span>
                    </div>
                  )
                })}
              </div>
            </>
          ) : <Empty msg="Tidak ada rekomendasi optimasi" />}
        </div>
      </div>

      {/* Reorder Intelligence */}
      <div className="analytics-section">
        <SectionHeader icon={<Package size={20} />} title="Reorder Intelligence" subtitle={`${reorder?.products_needing_reorder || 0} dari ${reorder?.total_products || 0} produk perlu reorder`} />
        {reorder?.recommendations?.length > 0 ? (
          <ResponsiveContainer width="100%" height={Math.min(400, reorder.recommendations.length * 40 + 40)}>
            <BarChart data={reorder.recommendations.slice(0, 10).map(r => ({
              name: r.product_name?.split(' ').slice(0, 3).join(' '),
              stok: r.current_stock,
              reorder_point: r.reorder_point,
            }))} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" stroke="var(--text-muted)" fontSize={11} />
              <YAxis type="category" dataKey="name" stroke="var(--text-muted)" fontSize={11} width={120} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="stok" fill="var(--blue)" name="Stok Saat Ini" radius={[0, 4, 4, 0]} />
              <Bar dataKey="reorder_point" fill="var(--orange)" name="Reorder Point" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <Empty msg="Tidak ada produk yang perlu reorder saat ini" />}
      </div>
    </div>
  )
}

// ─── Sub Components ─────────────────────────────────────────

function SectionHeader({ icon, title, subtitle, badge }) {
  return (
    <div className="analytics-section-header">
      <div className="analytics-section-icon">{icon}</div>
      <div style={{ flex: 1 }}>
        <div className="analytics-section-title">{title}</div>
        <div className="analytics-section-subtitle">{subtitle}</div>
      </div>
      {badge && <span className={`confidence-badge ${badge}`}>{badge === 'high' ? 'Akurasi Tinggi' : badge === 'medium' ? 'Akurasi Sedang' : 'Data Terbatas'}</span>}
    </div>
  )
}

function KpiCard({ label, value, color }) {
  return (
    <div className="analytics-kpi">
      <div className="analytics-kpi-value" style={{ color }}>{value}</div>
      <div className="analytics-kpi-label">{label}</div>
    </div>
  )
}

function ForecastStat({ label, value, color, icon }) {
  return (
    <div className="forecast-stat">
      <div className="forecast-stat-value" style={{ color }}>{icon}{icon ? ' ' : ''}{value}</div>
      <div className="forecast-stat-label">{label}</div>
    </div>
  )
}

function Empty({ msg }) {
  return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>{msg}</div>
}
