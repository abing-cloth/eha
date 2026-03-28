import { useState, useEffect } from 'react'
import { Brain, TrendingUp, AlertTriangle, Target, Loader } from 'lucide-react'

const ML_API_URL = '/ml'

export default function MLInsights() {
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInsights()
    const interval = setInterval(fetchInsights, 60000)
    return () => clearInterval(interval)
  }, [])

  const fetchInsights = async () => {
    try {
      const response = await fetch(`${ML_API_URL}/insights`)
      if (!response.ok) throw new Error('Failed to fetch')
      const data = await response.json()
      setInsights(data)
    } catch (error) {
      console.error('Failed to fetch ML insights:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="card animate-in delay-8" style={{ marginTop: 24 }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="ml-header-icon">
              <Brain size={18} />
            </div>
            <div>
              <div className="card-title">ML Insights</div>
              <div className="card-subtitle">AI-powered recommendations</div>
            </div>
          </div>
        </div>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Loader size={16} className="spinning" />
          Loading AI insights...
        </div>
      </div>
    )
  }

  if (!insights) return null

  const kpiCards = [
    {
      icon: Target,
      value: insights.summary?.optimization_opportunities ?? 0,
      label: 'Optimasi',
      color: 'var(--accent)',
      colorRaw: '#CDFF00',
    },
    {
      icon: AlertTriangle,
      value: insights.summary?.anomalies_detected ?? 0,
      label: 'Anomali',
      color: 'var(--orange)',
      colorRaw: '#FBBF24',
    },
    {
      icon: TrendingUp,
      value: insights.summary?.low_stock_products ?? 0,
      label: 'Low Stock',
      color: 'var(--green)',
      colorRaw: '#34D399',
    },
  ]

  return (
    <div className="card animate-in delay-8" style={{ marginTop: 24 }}>
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="ml-header-icon">
            <Brain size={18} />
          </div>
          <div>
            <div className="card-title">ML Insights</div>
            <div className="card-subtitle">AI-powered recommendations</div>
          </div>
        </div>
      </div>

      <div className="ml-insights-grid">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <div key={i} className="insight-card">
              <div className="insight-icon" style={{ background: `color-mix(in srgb, ${kpi.color} 12%, transparent)`, color: kpi.color }}>
                <Icon size={18} />
              </div>
              <div>
                <div className="insight-value">{kpi.value}</div>
                <div className="insight-label">{kpi.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      {insights.top_recommendations?.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div className="section-title">Rekomendasi</div>
          <div className="recommendations-list">
            {(insights.top_recommendations || []).slice(0, 3).map((rec, i) => (
              <div key={i} className="recommendation-item">
                <span
                  className={`priority-badge ${rec.priority}`}
                  style={{
                    background: rec.priority === 'high' ? 'var(--red-dim)' :
                                rec.priority === 'medium' ? 'var(--orange-dim)' : 'var(--blue-dim)',
                    color: rec.priority === 'high' ? 'var(--red)' :
                           rec.priority === 'medium' ? 'var(--orange)' : 'var(--blue)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 10,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {rec.priority}
                </span>
                <span className="rec-product">{rec.product_name}</span>
                <span className="rec-action">
                  {rec.action === 'reorder_urgent' ? 'Reorder Segera' :
                   rec.action === 'reorder_soon' ? 'Reorder' :
                   'Kurangi Stok'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {insights.recent_anomalies?.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div className="section-title">Anomali Terkini</div>
          <div className="anomalies-list">
            {(insights.recent_anomalies || []).slice(0, 2).map((anomaly, i) => (
              <div key={i} className="anomaly-item">
                <AlertTriangle size={14} style={{ color: 'var(--orange)' }} />
                <span>{anomaly.product_name}</span>
                <span className="anomaly-qty">Qty: {anomaly.quantity}</span>
                <span className={`severity-badge ${anomaly.severity}`}>
                  {anomaly.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
