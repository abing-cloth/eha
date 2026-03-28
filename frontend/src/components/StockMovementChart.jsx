import { useState, useEffect } from 'react'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import API from '../api'

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export default function StockMovementChart() {
  const [barData, setBarData] = useState([])
  const [hoveredBar, setHoveredBar] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const stats = await API.getMovementStats(7)
      const grouped = {}

      for (const row of stats) {
        const date = new Date(row.date)
        const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
        if (!grouped[key]) {
          grouped[key] = { date: key, inbound: 0, outbound: 0 }
        }
        grouped[key][row.type] = Number(row.total) || 0
      }

      const result = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        const label = DAY_LABELS[d.getDay()]
        const isToday = i === 0
        result.push({
          label,
          inbound: grouped[key]?.inbound || 0,
          outbound: grouped[key]?.outbound || 0,
          isToday,
        })
      }

      setBarData(result)
    } catch (error) {
      console.error('Failed to fetch movement stats:', error)
    }
  }

  const max = barData.length > 0
    ? Math.max(1, ...barData.map(d => Math.max(d.inbound, d.outbound)))
    : 1

  const totalIn = barData.reduce((s, d) => s + d.inbound, 0)
  const totalOut = barData.reduce((s, d) => s + d.outbound, 0)

  // Generate Y-axis labels
  const ySteps = 4
  const yLabels = Array.from({ length: ySteps + 1 }, (_, i) => Math.round((max / ySteps) * (ySteps - i)))

  return (
    <div className="card animate-in delay-5">
      <div className="card-header">
        <div>
          <div className="card-title">Pergerakan Stok</div>
          <div className="card-subtitle">7 hari terakhir</div>
        </div>
        <div className="smc-summary">
          <div className="smc-summary-item">
            <span className="smc-dot" style={{ background: 'var(--accent)' }} />
            <span className="smc-summary-label">Masuk</span>
            <span className="smc-summary-value">{totalIn}</span>
          </div>
          <div className="smc-summary-item">
            <span className="smc-dot" style={{ background: 'var(--cyan)' }} />
            <span className="smc-summary-label">Keluar</span>
            <span className="smc-summary-value">{totalOut}</span>
          </div>
        </div>
      </div>

      <div className="smc-chart-area">
        {/* Y-axis */}
        <div className="smc-y-axis">
          {yLabels.map((v, i) => (
            <span key={i}>{v}</span>
          ))}
        </div>

        {/* Chart body */}
        <div className="smc-chart-body">
          {/* Grid lines */}
          <div className="smc-grid">
            {yLabels.map((_, i) => (
              <div key={i} className="smc-grid-line" />
            ))}
          </div>

          {/* Bars */}
          <div className="smc-bars">
            {barData.map((d, i) => {
              const inH = (d.inbound / max) * 100
              const outH = (d.outbound / max) * 100
              const isHovered = hoveredBar === i
              const isDimmed = hoveredBar !== null && !isHovered

              return (
                <div
                  key={i}
                  className={`smc-bar-group ${d.isToday ? 'is-today' : ''} ${isHovered ? 'is-hovered' : ''}`}
                  onMouseEnter={() => setHoveredBar(i)}
                  onMouseLeave={() => setHoveredBar(null)}
                  onTouchStart={() => setHoveredBar(i)}
                  onTouchEnd={() => setHoveredBar(null)}
                >
                  <div className="smc-bar-pair" style={{ opacity: isDimmed ? 0.3 : 1 }}>
                    <div className="smc-bar smc-bar-in" style={{ height: `${Math.max(inH, 2)}%` }}>
                      <div className="smc-bar-glow" />
                    </div>
                    <div className="smc-bar smc-bar-out" style={{ height: `${Math.max(outH, 2)}%` }}>
                      <div className="smc-bar-glow" />
                    </div>
                  </div>
                  <span className={`smc-label ${d.isToday ? 'is-today' : ''}`}>{d.label}</span>

                  {/* Tooltip */}
                  {isHovered && (
                    <div className="smc-tooltip">
                      <div className="smc-tooltip-title">{d.label}{d.isToday ? ' (Hari ini)' : ''}</div>
                      <div className="smc-tooltip-row">
                        <ArrowDownLeft size={12} style={{ color: 'var(--accent)' }} />
                        <span>Masuk</span>
                        <strong>{d.inbound}</strong>
                      </div>
                      <div className="smc-tooltip-row">
                        <ArrowUpRight size={12} style={{ color: 'var(--cyan)' }} />
                        <span>Keluar</span>
                        <strong>{d.outbound}</strong>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
