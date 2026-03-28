import { useState, useEffect, useRef } from 'react'
import { Search, ChevronDown, Sun, Moon, LogOut, Settings, Menu, X } from 'lucide-react'
import NotificationDropdown from './NotificationDropdown'
import { getProfile, getTheme, applyTheme } from './SettingsPage'
import { NAV_ITEMS } from './Sidebar'
import PropTypes from 'prop-types'

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', sub: 'Ringkasan gudang Anda' },
  catalog: { title: 'Katalog', sub: 'Kelola produk inventaris' },
  suppliers: { title: 'Suppliers', sub: 'Kelola data supplier' },
  customers: { title: 'Customers', sub: 'Kelola data pelanggan' },
  sales: { title: 'Sales', sub: 'Transaksi penjualan' },
  analytics: { title: 'Analytics AI', sub: 'Insight berbasis AI' },
  reports: { title: 'Laporan', sub: 'Laporan keuangan' },
  warehouse: { title: 'Gudang', sub: 'Kelola zona & lokasi' },
  opname: { title: 'Stock Opname', sub: 'Verifikasi stok fisik' },
  users: { title: 'Kelola User', sub: 'Manajemen pengguna' },
  settings: { title: 'Pengaturan', sub: 'Konfigurasi sistem' },
}

export default function Header({ profile: profileProp, onLogout, onNavigate, onMenuToggle, activeNav }) {
  const profile = profileProp || getProfile()
  const initials = profile.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const pageInfo = PAGE_TITLES[activeNav] || PAGE_TITLES.dashboard

  const [theme, setTheme] = useState(getTheme)
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
  }

  return (
    <header className="header">
      {/* Mobile: Left cluster (hamburger + title) */}
      <div className="header-mobile-left">
        {onMenuToggle && (
          <button className="hamburger-btn" onClick={onMenuToggle} aria-label="Menu">
            <Menu size={20} strokeWidth={1.8} />
          </button>
        )}
        <div className="header-left">
          <h1>{pageInfo.title}</h1>
          <p>{pageInfo.sub}</p>
        </div>
      </div>

      {/* Right cluster */}
      <div className="header-right">
        <div className="search-box">
          <Search size={16} />
          <input type="text" placeholder="Cari..." />
        </div>

        <button className="icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Mode Siang' : 'Mode Malam'}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationDropdown />

        <div className="profile-wrapper" ref={menuRef}>
          <button className="profile-btn" onClick={() => setShowMenu(!showMenu)}>
            <div className="profile-avatar">{initials}</div>
            <div className="profile-info">
              <div className="name">{profile.name}</div>
              <div className="role">{profile.role}</div>
            </div>
            <ChevronDown size={14} color="var(--text-muted)" />
          </button>

          {showMenu && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="profile-avatar" style={{ width: 40, height: 40, fontSize: 15 }}>{initials}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{profile.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{profile.role}</div>
                </div>
              </div>
              <div className="profile-dropdown-divider" />
              {onNavigate && (
                <button className="profile-dropdown-item" onClick={() => { setShowMenu(false); onNavigate('settings') }}>
                  <Settings size={16} /> Pengaturan
                </button>
              )}
              {onLogout && (
                <button className="profile-dropdown-item danger" onClick={() => { setShowMenu(false); onLogout() }}>
                  <LogOut size={16} /> Logout
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

Header.propTypes = {
  profile: PropTypes.shape({ name: PropTypes.string, role: PropTypes.string }),
  onLogout: PropTypes.func.isRequired,
  onNavigate: PropTypes.func.isRequired,
  onMenuToggle: PropTypes.func.isRequired,
  activeNav: PropTypes.string,
}
