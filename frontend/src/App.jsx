import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import LoginPage from './components/LoginPage'
import StatCards from './components/StatCards'
import StockMovementChart from './components/StockMovementChart'
import CategoryChart from './components/CategoryChart'
import RecentActivity from './components/RecentActivity'
import WarehouseZones from './components/WarehouseZones'
import MLInsights from './components/MLInsights'
import CatalogPage from './components/CatalogPage'
import SuppliersPage from './components/SuppliersPage'
import CustomersPage from './components/CustomersPage'
import SalesPage from './components/SalesPage'
import WarehousePage from './components/WarehousePage'
import StockOpnamePage from './components/StockOpnamePage'
import UsersPage from './components/UsersPage'
import AnalyticsPage from './components/AnalyticsPage'
import FinancialReportPage from './components/FinancialReportPage'
import SettingsPage, { getProfile, getTheme, applyTheme } from './components/SettingsPage'
import { LayoutGrid, Package, ShoppingCart, BarChart3, Menu as MenuIcon } from 'lucide-react'
import API from './api'

const SESSION_KEY = 'eha_user'

function getStoredUser() {
  try {
    const saved = localStorage.getItem(SESSION_KEY)
    return saved ? JSON.parse(saved) : null
  } catch { return null }
}

export default function App() {
  const [user, setUser] = useState(getStoredUser)
  const [collapsed, setCollapsed] = useState(false)
  const [activeNav, setActiveNav] = useState('dashboard')
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(getProfile)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Apply saved theme on mount
  useEffect(() => {
    applyTheme(getTheme())
  }, [])

  useEffect(() => {
    if (user) {
      fetchData()
      const interval = setInterval(fetchData, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchData = async () => {
    try {
      const [statsData, activityData] = await Promise.all([
        API.getStats(),
        API.getActivity(10),
      ])
      setStats(statsData)
      setActivity(activityData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Listen for auth:expired events (token expired / 401)
  useEffect(() => {
    const onExpired = () => handleLogout()
    globalThis.addEventListener('auth:expired', onExpired)
    return () => globalThis.removeEventListener('auth:expired', onExpired)
  }, [])

  const handleLogin = (userData) => {
    // Token is already saved by API.login()
    localStorage.setItem(SESSION_KEY, JSON.stringify(userData))
    setUser(userData)
    setActiveNav('dashboard')
    setLoading(true)
  }

  const handleLogout = () => {
    API.clearToken()
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
    setActiveNav('dashboard')
    setStats(null)
    setActivity([])
  }

  // ─── Not logged in → show login ──────────────────────────────
  if (!user) {
    return <LoginPage onLogin={handleLogin} />
  }

  // ─── Permission check ────────────────────────────────────────
  const role = user.role
  const canEdit = role === 'owner' || role === 'admin'
  const isOwner = role === 'owner'

  // ─── Route rendering based on role ───────────────────────────
  const renderPage = () => {
    switch (activeNav) {
      case 'catalog':
        return <CatalogPage readOnly={!canEdit} />
      case 'suppliers':
        if (!canEdit) return <AccessDenied />
        return <SuppliersPage />
      case 'customers':
        if (!canEdit) return <AccessDenied />
        return <CustomersPage />
      case 'sales':
        if (!canEdit) return <AccessDenied />
        return <SalesPage />
      case 'analytics':
        if (!canEdit) return <AccessDenied />
        return <AnalyticsPage />
      case 'reports':
        if (!canEdit) return <AccessDenied />
        return <FinancialReportPage />
      case 'warehouse':
        if (!canEdit) return <AccessDenied />
        return <WarehousePage currentUser={user} />
      case 'opname':
        if (!canEdit) return <AccessDenied />
        return <StockOpnamePage />
      case 'users':
        if (!isOwner) return <AccessDenied />
        return <UsersPage currentUser={user} />
      case 'settings':
        if (!canEdit) return <AccessDenied />
        return <SettingsPage onProfileUpdate={setProfile} onThemeChange={() => {}} />
      case 'dashboard':
      default:
        if (loading) {
          return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh', color: 'var(--text-secondary)' }}>
              Memuat data...
            </div>
          )
        }
        return (
          <>
            <StatCards stats={stats} />
            <div className="charts-row">
              <StockMovementChart />
              <CategoryChart data={stats?.categoryDistribution || []} />
            </div>
            <div className="bottom-row">
              <RecentActivity activity={activity} />
              <WarehouseZones zones={stats?.warehouseZones || []} />
            </div>
            <MLInsights />
          </>
        )
    }
  }

  const BOTTOM_NAV = [
    { key: 'dashboard', icon: LayoutGrid, label: 'Home' },
    { key: 'catalog', icon: Package, label: 'Produk' },
    { key: 'sales', icon: ShoppingCart, label: 'Sales' },
    { key: 'analytics', icon: BarChart3, label: 'Insight' },
    { key: 'more', icon: MenuIcon, label: 'Menu' },
  ]

  const handleBottomNav = (key) => {
    if (key === 'more') {
      setMobileMenuOpen(prev => !prev)
    } else {
      setActiveNav(key)
      setMobileMenuOpen(false)
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />
      <div className="main-area">
        <Header profile={profile} user={user} onLogout={handleLogout} onNavigate={setActiveNav} onMenuToggle={() => setMobileMenuOpen(prev => !prev)} activeNav={activeNav} />
        <div className="content">
          {renderPage()}
        </div>
        {/* Mobile Bottom Nav */}
        <nav className="bottom-nav">
          {BOTTOM_NAV.map(item => {
            const Icon = item.icon
            const isActive = item.key === 'more' ? mobileMenuOpen : activeNav === item.key
            return (
              <button
                key={item.key}
                className={`bottom-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleBottomNav(item.key)}
              >
                <Icon size={22} strokeWidth={isActive ? 2.2 : 1.6} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

function AccessDenied() {
  return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h2 style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Akses Ditolak</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Anda tidak memiliki izin untuk mengakses halaman ini. Hubungi Owner untuk mendapatkan akses.</p>
      </div>
    </div>
  )
}
