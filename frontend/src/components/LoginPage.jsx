import { useState } from 'react'
import { LogIn, Eye, EyeOff, Lock, User, Box, BarChart3, Truck, ShieldCheck } from 'lucide-react'
import API from '../api'
import PropTypes from 'prop-types'

const features = [
  { icon: Box, text: 'Real-time Inventory Tracking' },
  { icon: BarChart3, text: 'Analytics & ML Insights' },
  { icon: Truck, text: 'Multi-Warehouse Management' },
  { icon: ShieldCheck, text: 'Role-based Access Control' },
]

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi')
      return
    }

    setLoading(true)
    try {
      const data = await API.login(username.trim(), password)
      onLogin(data.user)
    } catch (err) {
      setError(err.message || 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* Background effects */}
      <div className="login-bg">
        <div className="login-orb login-orb-1" />
        <div className="login-orb login-orb-2" />
        <div className="login-grid-overlay" />
      </div>

      <div className="login-container">
        {/* Left Panel — Branding */}
        <div className="login-branding">
          <div className="login-branding-inner">
            <div className="login-brand-logo">
              <div className="login-brand-icon">E</div>
              <span>EHA Inventory</span>
            </div>

            <div className="login-brand-hero">
              <h2>Kelola Inventaris dengan Cerdas</h2>
              <p>Sistem manajemen gudang terintegrasi dengan AI untuk efisiensi operasional maksimal.</p>
            </div>

            <div className="login-features">
              {features.map((f, i) => {
                const Icon = f.icon
                return (
                  <div key={i} className="login-feature-item">
                    <div className="login-feature-icon">
                      <Icon size={16} strokeWidth={1.8} />
                    </div>
                    <span>{f.text}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="login-branding-footer">
            <span>EHA Inventory v1.0</span>
          </div>
        </div>

        {/* Right Panel — Form */}
        <div className="login-form-panel">
          <div className="login-form-inner">
            {/* Mobile logo (hidden on desktop) */}
            <div className="login-mobile-logo">
              <div className="login-brand-icon">E</div>
              <h1>EHA Inventory</h1>
            </div>

            <div className="login-form-header">
              <h1>Selamat Datang</h1>
              <p>Masuk ke akun Anda untuk melanjutkan</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              {error && (
                <div className="login-error">
                  <Lock size={14} />
                  {error}
                </div>
              )}

              <div className="login-field-group">
                <label className="login-label" htmlFor="login-user">Username</label>
                <div className={`login-field ${focused === 'user' ? 'is-focused' : ''} ${username ? 'has-value' : ''}`}>
                  <User size={18} className="login-field-icon" />
                  <input
                    id="login-user"
                    type="text"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    onFocus={() => setFocused('user')}
                    onBlur={() => setFocused(null)}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              </div>

              <div className="login-field-group">
                <label className="login-label" htmlFor="login-pass">Password</label>
                <div className={`login-field ${focused === 'pass' ? 'is-focused' : ''} ${password ? 'has-value' : ''}`}>
                  <Lock size={18} className="login-field-icon" />
                  <input
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocused('pass')}
                    onBlur={() => setFocused(null)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="login-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-btn"
                disabled={loading}
              >
                {loading ? (
                  <span className="login-spinner" />
                ) : (
                  <LogIn size={18} />
                )}
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="login-footer">
              Warehouse Management System
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

LoginPage.propTypes = {
  onLogin: PropTypes.func.isRequired,
}
