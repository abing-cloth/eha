import { Filter, ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react'
import PropTypes from 'prop-types'

const statusConfig = {
  inbound: { label: 'Inbound', icon: ArrowDownLeft, color: 'var(--green)' },
  outbound: { label: 'Outbound', icon: ArrowUpRight, color: 'var(--blue)' },
}

const formatTimeAgo = (timestamp) => {
  const now = new Date()
  const then = new Date(timestamp)
  const seconds = Math.floor((now - then) / 1000)

  if (seconds < 60) return 'baru saja'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m lalu`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}j lalu`
  return `${Math.floor(seconds / 86400)}h lalu`
}

export default function RecentActivity({ activity = [] }) {
  return (
    <div className="card animate-in delay-7">
      <div className="card-header">
        <div>
          <div className="card-title">Aktivitas Terkini</div>
          <div className="card-subtitle">Pergerakan stok terbaru</div>
        </div>
        <div className="table-actions">
          <button className="btn-filter">
            <Filter size={14} />
            Filter
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Produk</th>
              <th>Qty</th>
              <th>Lokasi</th>
              <th>Status</th>
              <th>Waktu</th>
            </tr>
          </thead>
          <tbody>
            {activity.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                  Belum ada aktivitas
                </td>
              </tr>
            ) : (
              activity.map((item, i) => {
                const cfg = statusConfig[item.type] || statusConfig.inbound
                return (
                  <tr key={i}>
                    <td className="td-id">{item.reference || `#${item.id}`}</td>
                    <td className="td-product">{item.product_name || item.sku}</td>
                    <td className="td-qty">{item.quantity}</td>
                    <td className="td-location">{item.zone_name || '-'}</td>
                    <td>
                      <span className={`status-badge ${item.type}`}>
                        {cfg.label}
                      </span>
                    </td>
                    <td className="td-time">{formatTimeAgo(item.created_at)}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

RecentActivity.propTypes = {
  activity: PropTypes.array,
}
