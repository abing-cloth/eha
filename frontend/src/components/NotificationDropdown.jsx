import { useState, useEffect, useRef } from 'react'
import { Bell, Package, TrendingUp, TrendingDown, ShoppingCart, ClipboardCheck, Check, CheckCheck } from 'lucide-react'
import API from '../api'

const TYPE_CONFIG = {
  low_stock: { icon: Package, color: 'var(--orange)', bg: 'var(--orange-dim)' },
  stock_in: { icon: TrendingUp, color: 'var(--green)', bg: 'var(--green-dim)' },
  stock_out: { icon: TrendingDown, color: 'var(--blue)', bg: 'var(--blue-dim)' },
  sale: { icon: ShoppingCart, color: 'var(--accent)', bg: 'var(--accent-dim)' },
  opname: { icon: ClipboardCheck, color: 'var(--cyan)', bg: 'var(--cyan-dim)' },
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Baru saja'
  if (mins < 60) return `${mins} menit lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  return `${days} hari lalu`
}

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const dropdownRef = useRef(null)

  const fetchNotifications = async () => {
    try {
      // Generate new notifications first, then fetch
      await API.generateNotifications()
      const data = await API.getNotifications({ limit: 20 })
      setNotifications(data.notifications)
      setUnreadCount(data.unread_count)
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
    }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000) // refresh every 30s
    return () => clearInterval(interval)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleMarkRead = async (id) => {
    try {
      await API.markNotificationRead(id)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await API.markAllNotificationsRead()
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  return (
    <div className="notif-wrapper" ref={dropdownRef}>
      <button className="icon-btn" onClick={() => { setOpen(!open); if (!open) fetchNotifications(); }}>
        <Bell size={18} />
        {unreadCount > 0 && <span className="badge"></span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <h3>Notifikasi</h3>
            {unreadCount > 0 && (
              <button className="notif-mark-all" onClick={handleMarkAllRead}>
                <CheckCheck size={14} />
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">Tidak ada notifikasi</div>
            ) : (
              notifications.map(n => {
                const config = TYPE_CONFIG[n.type] || TYPE_CONFIG.low_stock
                const Icon = config.icon
                return (
                  <div
                    key={n.id}
                    className={`notif-item ${n.is_read ? 'read' : 'unread'}`}
                    onClick={() => !n.is_read && handleMarkRead(n.id)}
                  >
                    <div className="notif-icon" style={{ background: config.bg, color: config.color }}>
                      <Icon size={16} />
                    </div>
                    <div className="notif-content">
                      <div className="notif-title">{n.title}</div>
                      <div className="notif-message">{n.message}</div>
                      <div className="notif-time">{timeAgo(n.created_at)}</div>
                    </div>
                    {!n.is_read && (
                      <div className="notif-unread-dot"></div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
