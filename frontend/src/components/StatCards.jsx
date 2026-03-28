import { ArrowUp, ArrowDown, AlertTriangle, Package, TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react'
import PropTypes from 'prop-types'

const generateSparklineData = (value) => {
  const data = []
  for (let i = 0; i < 12; i++) {
    const variance = Math.random() * 0.3 - 0.15
    data.push(Math.max(10, value * (0.7 + i * 0.025) * (1 + variance)))
  }
  return data
}

const getStatsConfig = (stats) => {
  if (!stats) return []

  const lowStockCount = stats.lowStockAlerts || 0

  return [
    {
      label: 'Total Produk',
      value: stats.totalProducts?.toLocaleString() || '0',
      change: `${stats.totalProducts || 0} SKU`,
      up: true,
      icon: Package,
      color: 'var(--accent)',
      colorRaw: '#CDFF00',
      data: generateSparklineData(stats.totalProducts || 0),
    },
    {
      label: 'Stok Masuk',
      value: stats.inboundToday?.toLocaleString() || '0',
      change: `${stats.inboundToday || 0} unit hari ini`,
      up: (stats.inboundToday || 0) > 0,
      icon: TrendingUp,
      color: 'var(--green)',
      colorRaw: '#34D399',
      data: generateSparklineData(stats.inboundToday || 0),
    },
    {
      label: 'Stok Keluar',
      value: stats.outboundToday?.toLocaleString() || '0',
      change: `${stats.outboundToday || 0} unit hari ini`,
      up: false,
      icon: TrendingDown,
      color: 'var(--blue)',
      colorRaw: '#60A5FA',
      data: generateSparklineData(stats.outboundToday || 0),
    },
    {
      label: 'Stok Rendah',
      value: lowStockCount.toString(),
      change: `${lowStockCount} produk`,
      up: false,
      isWarning: lowStockCount > 0,
      icon: ShieldAlert,
      color: 'var(--orange)',
      colorRaw: '#FBBF24',
      data: generateSparklineData(lowStockCount),
    },
  ]
}

function SparkLine({ data, color, width = 90, height = 40 }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 8) - 4
    return `${x},${y}`
  })
  const line = pts.join(' ')
  const area = `0,${height} ${line} ${width},${height}`
  const id = `spark-${color.replace(/[^a-z0-9]/gi, '')}-${Math.random().toString(36).slice(2, 6)}`

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${id})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={width}
        cy={height - ((data[data.length - 1] - min) / range) * (height - 8) - 4}
        r="3"
        fill={color}
      />
    </svg>
  )
}

export default function StatCards({ stats }) {
  const statsConfig = getStatsConfig(stats)

  return (
    <div className="stats-grid">
      {statsConfig.map((s, i) => {
        const Icon = s.icon
        return (
          <div key={i} className={`stat-card animate-in delay-${i + 1}`}>
            <div className="stat-card-left">
              <div className="stat-icon-wrap" style={{ background: `color-mix(in srgb, ${s.color} 12%, transparent)`, color: s.color }}>
                <Icon size={20} strokeWidth={1.8} />
              </div>
              <div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value">{s.value}</div>
                <div className={`stat-change ${s.isWarning ? 'down' : s.up ? 'up' : 'down'}`}>
                  {s.isWarning ? <AlertTriangle size={11} /> : s.up ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
                  {s.change}
                </div>
              </div>
            </div>
            <div className="stat-chart">
              <SparkLine data={s.data} color={s.colorRaw} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

StatCards.propTypes = {
  stats: PropTypes.object,
}
