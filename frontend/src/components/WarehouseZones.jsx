import { Box } from 'lucide-react'
import PropTypes from 'prop-types'

const getZoneColor = (utilization) => {
  if (utilization >= 90) return { color: 'var(--orange)', raw: '#FBBF24' }
  if (utilization >= 70) return { color: 'var(--blue)', raw: '#60A5FA' }
  return { color: 'var(--green)', raw: '#34D399' }
}

export default function WarehouseZones({ zones = [] }) {
  return (
    <div className="card animate-in delay-7">
      <div style={{ marginBottom: 20 }}>
        <div className="card-title">Zona Gudang</div>
        <div className="card-subtitle" style={{ marginTop: 3 }}>Kapasitas real-time</div>
      </div>

      <div className="zones-list">
        {zones.map((z, i) => {
          const utilization = parseFloat(z.utilization) || 0
          const { color, raw } = getZoneColor(utilization)
          return (
            <div key={i} className="zone-card">
              <div className="zone-top">
                <div className="zone-info">
                  <div
                    className="zone-icon"
                    style={{ background: `color-mix(in srgb, ${color} 12%, transparent)`, color }}
                  >
                    <Box size={17} />
                  </div>
                  <div>
                    <div className="zone-name">{z.name}</div>
                    <div className="zone-items">{parseInt(z.current_stock || 0).toLocaleString()} items</div>
                  </div>
                </div>
                <div className="zone-pct" style={{ color }}>
                  {utilization}%
                </div>
              </div>
              <div className="zone-bar">
                <div
                  className="zone-fill"
                  style={{
                    width: `${utilization}%`,
                    background: `linear-gradient(90deg, ${raw}88, ${raw})`,
                    boxShadow: `0 0 8px ${raw}40`,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

WarehouseZones.propTypes = {
  zones: PropTypes.array,
}
