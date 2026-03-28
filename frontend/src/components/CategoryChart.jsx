import { MoreVertical } from 'lucide-react'
import PropTypes from 'prop-types'

function DonutChart({ segments, size = 150 }) {
  const total = segments.reduce((s, seg) => s + seg.pct, 0)
  const strokeWidth = 20
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke="var(--border)" strokeWidth={strokeWidth}
      />
      {segments.map((seg, i) => {
        const dash = (seg.pct / total) * circumference
        const gap = circumference - dash
        const el = (
          <circle
            key={i}
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dash - 4} ${gap + 4}`}
            strokeDashoffset={-offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)',
              filter: `drop-shadow(0 0 6px ${seg.color}40)`,
            }}
          />
        )
        offset += dash
        return el
      })}
    </svg>
  )
}

export default function CategoryChart({ data = [] }) {
  const total = data.reduce((sum, cat) => sum + parseInt(cat.count || 0), 0)

  const categories = data.map(cat => ({
    name: cat.name,
    pct: total > 0 ? Math.round((cat.count / total) * 100) : 0,
    color: cat.color || 'var(--accent)',
    count: cat.count
  }))

  return (
    <div className="card animate-in delay-6">
      <div className="card-header">
        <div>
          <div className="card-title">Category Distribution</div>
          <div className="card-subtitle">Products by category</div>
        </div>
        <button className="more-btn">
          <MoreVertical size={16} />
        </button>
      </div>

      <div className="donut-section">
        <div className="donut-wrapper">
          <DonutChart segments={categories} size={150} />
          <div className="donut-center">
            <div className="value">{total.toLocaleString()}</div>
            <div className="label">Total</div>
          </div>
        </div>

        <div className="category-list">
          {categories.map((cat, i) => (
            <div key={i} className="category-item">
              <span className="category-dot" style={{ background: cat.color }} />
              <div className="category-info">
                <div className="category-row">
                  <span className="name">{cat.name}</span>
                  <span className="pct">{cat.pct}%</span>
                </div>
                <div className="category-bar">
                  <div
                    className="category-fill"
                    style={{ width: `${cat.pct}%`, background: cat.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

CategoryChart.propTypes = {
  data: PropTypes.array,
}
