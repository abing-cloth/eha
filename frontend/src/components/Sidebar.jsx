import {
  LayoutGrid, Package, Users, UserCircle, ShoppingCart,
  BarChart3, Warehouse, ClipboardCheck, Settings,
  PanelLeftClose, PanelLeft, Shield, FileText, LogOut, ChevronRight, X
} from 'lucide-react'
import PropTypes from 'prop-types'

const NAV_ITEMS = [
  { key: 'dashboard',  icon: LayoutGrid,    label: 'Dashboard',     roles: ['owner', 'admin', 'staff'], group: 'main' },
  { key: 'catalog',    icon: Package,       label: 'Katalog',       roles: ['owner', 'admin', 'staff'], group: 'main' },
  { key: 'sales',      icon: ShoppingCart,  label: 'Sales',         roles: ['owner', 'admin'], group: 'main' },
  { key: 'suppliers',  icon: Users,         label: 'Suppliers',     roles: ['owner', 'admin'], group: 'manage' },
  { key: 'customers',  icon: UserCircle,    label: 'Customers',     roles: ['owner', 'admin'], group: 'manage' },
  { key: 'warehouse',  icon: Warehouse,     label: 'Gudang',        roles: ['owner', 'admin'], group: 'manage' },
  { key: 'opname',     icon: ClipboardCheck,label: 'Stock Opname',  roles: ['owner', 'admin'], group: 'manage' },
  { key: 'analytics',  icon: BarChart3,     label: 'Analytics AI',  roles: ['owner', 'admin'], group: 'reports' },
  { key: 'reports',    icon: FileText,      label: 'Laporan',       roles: ['owner', 'admin'], group: 'reports' },
  { key: 'users',      icon: Shield,        label: 'Kelola User',   roles: ['owner'], group: 'system' },
  { key: 'settings',   icon: Settings,      label: 'Pengaturan',    roles: ['owner', 'admin'], group: 'system' },
]

const GROUP_LABELS = {
  main: 'MENU',
  manage: 'KELOLA',
  reports: 'LAPORAN',
  system: 'SISTEM',
}

export { NAV_ITEMS }

export default function Sidebar({ collapsed, setCollapsed, activeNav, setActiveNav, user, onLogout, mobileOpen, onMobileClose }) {
  const role = user?.role || 'staff'
  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(role))
  const initials = user?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'

  const handleNavClick = (key) => {
    setActiveNav(key)
    if (onMobileClose) onMobileClose()
  }

  // Group items
  const groups = []
  let currentGroup = null
  for (const item of visibleItems) {
    if (item.group !== currentGroup) {
      currentGroup = item.group
      groups.push({ label: GROUP_LABELS[item.group] || '', items: [] })
    }
    groups[groups.length - 1].items.push(item)
  }

  return (
    <>
    <div className={`mobile-overlay ${mobileOpen ? 'show' : ''}`} onClick={onMobileClose} />
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      {/* Logo + mobile close */}
      <div className="sidebar-logo">
        <div className="logo-icon">E</div>
        <div className="logo-text">
          <h2>EHA</h2>
          <span>Inventory</span>
        </div>
        <button className="sidebar-close-mobile" onClick={onMobileClose} aria-label="Close">
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {groups.map((group, gi) => (
          <div key={gi} className="nav-group">
            {!collapsed && group.label && (
              <div className="nav-group-label">{group.label}</div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.key
              return (
                <button
                  key={item.key}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.key)}
                >
                  <div className="nav-item-icon">
                    <Icon size={19} strokeWidth={isActive ? 2.2 : 1.7} />
                  </div>
                  <span className="nav-item-label">{item.label}</span>
                  {!collapsed && isActive && <ChevronRight size={14} className="nav-item-arrow" />}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User Section + Footer */}
      <div className="sidebar-footer">
        {!collapsed && user && (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.full_name}</div>
              <div className="sidebar-user-role">{user.role}</div>
            </div>
            <button className="sidebar-logout-btn" onClick={onLogout} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        )}
        {collapsed && user && (
          <button className="sidebar-logout-btn collapsed-logout" onClick={onLogout} title="Logout">
            <LogOut size={18} />
          </button>
        )}
        <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          <span>{collapsed ? '' : 'Collapse'}</span>
        </button>
      </div>
    </aside>
    </>
  )
}

Sidebar.propTypes = {
  collapsed: PropTypes.bool.isRequired,
  setCollapsed: PropTypes.func.isRequired,
  activeNav: PropTypes.string.isRequired,
  setActiveNav: PropTypes.func.isRequired,
  user: PropTypes.shape({ role: PropTypes.string, full_name: PropTypes.string }),
  onLogout: PropTypes.func.isRequired,
  mobileOpen: PropTypes.bool,
  onMobileClose: PropTypes.func,
}
