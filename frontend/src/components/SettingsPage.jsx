import { useState, useEffect } from 'react'
import {
  Settings, Save, User, Building2, Bell, Warehouse,
  Shield, Database, ChevronRight, Check, Info, RotateCcw,
  Sun, Moon, Monitor
} from 'lucide-react'
import API from '../api'
import PropTypes from 'prop-types'

// ─── Default Settings ─────────────────────────────────────────
const DEFAULTS = {
  profile: {
    name: 'Indah Cika',
    role: 'Owner',
    greeting: 'Selamat datang Bu Bos',
  },
  company: {
    name: 'EHA',
    tagline: 'Hair Extension & Accessories',
    phone: '',
    email: '',
    address: '',
  },
  notifications: {
    lowStock: true,
    stockMovement: true,
    sales: true,
    opname: true,
    refreshInterval: 30,
  },
  warehouse: {
    lowStockThreshold: 5,
    currency: 'IDR',
    dateFormat: 'DD/MM/YYYY',
  },
}

const STORAGE_KEY = 'eha_settings'
const THEME_KEY = 'eha_theme'

// ─── Theme getter ─────────────────────────────────────────────
export function getTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || 'dark'
  } catch { return 'dark' }
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem(THEME_KEY, theme)
}

// ─── Public getter (used by Header, etc.) ─────────────────────
export function getProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const settings = JSON.parse(saved)
      return { ...DEFAULTS.profile, ...settings.profile }
    }
  } catch {}
  return DEFAULTS.profile
}

export function getSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const settings = JSON.parse(saved)
      return {
        profile: { ...DEFAULTS.profile, ...settings.profile },
        company: { ...DEFAULTS.company, ...settings.company },
        notifications: { ...DEFAULTS.notifications, ...settings.notifications },
        warehouse: { ...DEFAULTS.warehouse, ...settings.warehouse },
      }
    }
  } catch {}
  return DEFAULTS
}

// ─── Tabs Configuration ──────────────────────────────────────
const TABS = [
  { key: 'profile', label: 'Profil', icon: User },
  { key: 'company', label: 'Perusahaan', icon: Building2 },
  { key: 'notifications', label: 'Notifikasi', icon: Bell },
  { key: 'warehouse', label: 'Gudang', icon: Warehouse },
  { key: 'appearance', label: 'Tampilan', icon: Sun },
  { key: 'system', label: 'Sistem', icon: Database },
]

// ─── Main Component ──────────────────────────────────────────
export default function SettingsPage({ onProfileUpdate, onThemeChange }) {
  const [activeTab, setActiveTab] = useState('profile')
  const [settings, setSettings] = useState(getSettings)
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [systemInfo, setSystemInfo] = useState(null)
  const [theme, setTheme] = useState(getTheme)

  useEffect(() => {
    if (activeTab === 'system') fetchSystemInfo()
  }, [activeTab])

  const fetchSystemInfo = async () => {
    try {
      const [stats, zones] = await Promise.all([
        API.getStats(),
        API.getZones(),
      ])
      setSystemInfo({
        totalProducts: stats.totalProducts,
        totalCategories: stats.categoryDistribution?.length || 0,
        totalZones: zones?.length || 0,
        lowStockCount: stats.lowStockAlerts,
        dbStatus: 'Connected',
      })
    } catch {
      setSystemInfo({ dbStatus: 'Error' })
    }
  }

  const updateField = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }))
    setDirty(true)
    setSaved(false)
  }

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setSaved(true)
    setDirty(false)
    if (onProfileUpdate) onProfileUpdate(settings.profile)
    setTimeout(() => setSaved(false), 2500)
  }

  const handleReset = (section) => {
    setSettings(prev => ({
      ...prev,
      [section]: DEFAULTS[section],
    }))
    setDirty(true)
    setSaved(false)
  }

  // ─── Render Sections ────────────────────────────────────────

  const renderProfile = () => (
    <SettingsSection
      title="Profil Pengguna"
      description="Informasi yang ditampilkan di header dashboard"
      icon={<User size={20} />}
      onReset={() => handleReset('profile')}
    >
      <FieldGroup label="Sapaan" hint="Teks sapaan di header, contoh: Selamat datang Bu Bos">
        <input
          type="text"
          value={settings.profile.greeting}
          onChange={e => updateField('profile', 'greeting', e.target.value)}
          placeholder="Selamat datang Bu Bos"
        />
      </FieldGroup>
      <div className="settings-row">
        <FieldGroup label="Nama Lengkap">
          <input
            type="text"
            value={settings.profile.name}
            onChange={e => updateField('profile', 'name', e.target.value)}
            placeholder="Indah Cika"
          />
        </FieldGroup>
        <FieldGroup label="Jabatan">
          <input
            type="text"
            value={settings.profile.role}
            onChange={e => updateField('profile', 'role', e.target.value)}
            placeholder="Owner"
          />
        </FieldGroup>
      </div>
      <PreviewBox
        label="Preview Header"
        lines={[
          { text: `${settings.profile.greeting} ${settings.profile.name}`, bold: true },
          { text: `${settings.profile.name} — ${settings.profile.role}`, muted: true },
        ]}
      />
    </SettingsSection>
  )

  const renderCompany = () => (
    <SettingsSection
      title="Informasi Perusahaan"
      description="Data toko/perusahaan untuk invoice dan laporan"
      icon={<Building2 size={20} />}
      onReset={() => handleReset('company')}
    >
      <div className="settings-row">
        <FieldGroup label="Nama Perusahaan">
          <input
            type="text"
            value={settings.company.name}
            onChange={e => updateField('company', 'name', e.target.value)}
            placeholder="EHA"
          />
        </FieldGroup>
        <FieldGroup label="Tagline / Deskripsi">
          <input
            type="text"
            value={settings.company.tagline}
            onChange={e => updateField('company', 'tagline', e.target.value)}
            placeholder="Hair Extension & Accessories"
          />
        </FieldGroup>
      </div>
      <div className="settings-row">
        <FieldGroup label="Telepon">
          <input
            type="tel"
            value={settings.company.phone}
            onChange={e => updateField('company', 'phone', e.target.value)}
            placeholder="+62 812 xxxx xxxx"
          />
        </FieldGroup>
        <FieldGroup label="Email">
          <input
            type="email"
            value={settings.company.email}
            onChange={e => updateField('company', 'email', e.target.value)}
            placeholder="info@eha.co.id"
          />
        </FieldGroup>
      </div>
      <FieldGroup label="Alamat">
        <textarea
          value={settings.company.address}
          onChange={e => updateField('company', 'address', e.target.value)}
          placeholder="Jl. Contoh No. 123, Jakarta"
          rows={3}
        />
      </FieldGroup>
    </SettingsSection>
  )

  const renderNotifications = () => (
    <SettingsSection
      title="Pengaturan Notifikasi"
      description="Kontrol jenis notifikasi yang ingin diterima"
      icon={<Bell size={20} />}
      onReset={() => handleReset('notifications')}
    >
      <ToggleField
        label="Peringatan Stok Rendah"
        description="Notifikasi saat produk di bawah batas minimum"
        checked={settings.notifications.lowStock}
        onChange={v => updateField('notifications', 'lowStock', v)}
        color="var(--orange)"
      />
      <ToggleField
        label="Pergerakan Stok"
        description="Notifikasi saat ada stok masuk atau keluar"
        checked={settings.notifications.stockMovement}
        onChange={v => updateField('notifications', 'stockMovement', v)}
        color="var(--green)"
      />
      <ToggleField
        label="Penjualan Baru"
        description="Notifikasi saat ada penjualan baru tercatat"
        checked={settings.notifications.sales}
        onChange={v => updateField('notifications', 'sales', v)}
        color="var(--accent)"
      />
      <ToggleField
        label="Stock Opname"
        description="Notifikasi saat sesi stock opname dimulai atau selesai"
        checked={settings.notifications.opname}
        onChange={v => updateField('notifications', 'opname', v)}
        color="var(--cyan)"
      />
      <FieldGroup label="Interval Refresh (detik)" hint="Seberapa sering notifikasi di-refresh otomatis">
        <select
          value={settings.notifications.refreshInterval}
          onChange={e => updateField('notifications', 'refreshInterval', Number(e.target.value))}
        >
          <option value={15}>15 detik</option>
          <option value={30}>30 detik</option>
          <option value={60}>1 menit</option>
          <option value={120}>2 menit</option>
          <option value={300}>5 menit</option>
        </select>
      </FieldGroup>
    </SettingsSection>
  )

  const renderWarehouse = () => (
    <SettingsSection
      title="Pengaturan Gudang"
      description="Konfigurasi default untuk manajemen gudang"
      icon={<Warehouse size={20} />}
      onReset={() => handleReset('warehouse')}
    >
      <div className="settings-row">
        <FieldGroup label="Batas Stok Rendah" hint="Default minimum stok untuk peringatan">
          <input
            type="number"
            min={1}
            value={settings.warehouse.lowStockThreshold}
            onChange={e => updateField('warehouse', 'lowStockThreshold', Number(e.target.value))}
          />
        </FieldGroup>
        <FieldGroup label="Mata Uang">
          <select
            value={settings.warehouse.currency}
            onChange={e => updateField('warehouse', 'currency', e.target.value)}
          >
            <option value="IDR">IDR — Rupiah</option>
            <option value="USD">USD — US Dollar</option>
          </select>
        </FieldGroup>
      </div>
      <FieldGroup label="Format Tanggal">
        <select
          value={settings.warehouse.dateFormat}
          onChange={e => updateField('warehouse', 'dateFormat', e.target.value)}
        >
          <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2026)</option>
          <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</option>
        </select>
      </FieldGroup>
    </SettingsSection>
  )

  const renderSystem = () => (
    <SettingsSection
      title="Informasi Sistem"
      description="Status dan informasi teknis aplikasi"
      icon={<Database size={20} />}
    >
      <div className="settings-info-grid">
        <InfoRow icon={<Shield size={16} />} label="Versi Aplikasi" value="1.0.0" />
        <InfoRow icon={<Database size={16} />} label="Database" value={systemInfo?.dbStatus || 'Checking...'} status={systemInfo?.dbStatus === 'Connected' ? 'ok' : 'error'} />
        <InfoRow label="Total Produk" value={systemInfo?.totalProducts?.toLocaleString() || '—'} />
        <InfoRow label="Total Kategori" value={systemInfo?.totalCategories?.toString() || '—'} />
        <InfoRow label="Total Zona Gudang" value={systemInfo?.totalZones?.toString() || '—'} />
        <InfoRow label="Produk Stok Rendah" value={systemInfo?.lowStockCount?.toLocaleString() || '—'} status={systemInfo?.lowStockCount > 0 ? 'warning' : 'ok'} />
      </div>
      <div className="settings-info-note">
        <Info size={14} />
        <span>EHA Inventory menggunakan PostgreSQL, Node.js, dan React. Data disimpan di server, pengaturan profil disimpan di browser.</span>
      </div>
    </SettingsSection>
  )

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme)
    applyTheme(newTheme)
    if (onThemeChange) onThemeChange(newTheme)
  }

  const renderAppearance = () => (
    <SettingsSection
      title="Tampilan"
      description="Pilih mode tampilan aplikasi"
      icon={<Sun size={20} />}
    >
      <div className="theme-options">
        <button
          type="button"
          className={`theme-option ${theme === 'light' ? 'active' : ''}`}
          onClick={() => handleThemeChange('light')}
        >
          <div className="theme-option-preview light-preview">
            <div className="tp-sidebar" /><div className="tp-main"><div className="tp-header" /><div className="tp-content"><div className="tp-card" /><div className="tp-card" /></div></div>
          </div>
          <Sun size={16} />
          <span>Mode Siang</span>
        </button>
        <button
          type="button"
          className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
          onClick={() => handleThemeChange('dark')}
        >
          <div className="theme-option-preview dark-preview">
            <div className="tp-sidebar" /><div className="tp-main"><div className="tp-header" /><div className="tp-content"><div className="tp-card" /><div className="tp-card" /></div></div>
          </div>
          <Moon size={16} />
          <span>Mode Malam</span>
        </button>
      </div>
    </SettingsSection>
  )

  const tabContent = {
    profile: renderProfile,
    company: renderCompany,
    notifications: renderNotifications,
    warehouse: renderWarehouse,
    appearance: renderAppearance,
    system: renderSystem,
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title"><Settings size={28} /> Pengaturan</h1>
          <p className="page-subtitle">Kelola profil, perusahaan, notifikasi, dan preferensi sistem</p>
        </div>
        {dirty && (
          <button className="btn-primary" onClick={handleSave}>
            <Save size={16} />
            {saved ? 'Tersimpan!' : 'Simpan Perubahan'}
          </button>
        )}
        {saved && !dirty && (
          <span className="settings-saved-badge"><Check size={14} /> Tersimpan</span>
        )}
      </div>

      <div className="settings-layout">
        {/* Sidebar Tabs */}
        <div className="settings-tabs">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                className={`settings-tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
                <ChevronRight size={14} className="tab-arrow" />
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="settings-content">
          {tabContent[activeTab]?.()}
        </div>
      </div>
    </div>
  )
}

// ─── Reusable Sub-Components ─────────────────────────────────

function SettingsSection({ title, description, icon, children, onReset }) {
  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <div className="settings-section-icon">{icon}</div>
        <div>
          <h2 className="settings-section-title">{title}</h2>
          <p className="settings-section-desc">{description}</p>
        </div>
        {onReset && (
          <button className="settings-reset-btn" onClick={onReset} title="Reset ke default">
            <RotateCcw size={14} />
          </button>
        )}
      </div>
      <div className="settings-section-body">{children}</div>
    </div>
  )
}

function FieldGroup({ label, hint, children }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  )
}

function ToggleField({ label, description, checked, onChange, color }) {
  return (
    <button
      type="button"
      className="settings-toggle"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      aria-label={label}
    >
      <div className="settings-toggle-info">
        <div className="settings-toggle-label">{label}</div>
        <div className="settings-toggle-desc">{description}</div>
      </div>
      <div className={`toggle-switch ${checked ? 'on' : ''}`} style={checked ? { background: color } : {}}>
        <div className="toggle-knob" />
      </div>
    </button>
  )
}

function PreviewBox({ label, lines }) {
  return (
    <div className="settings-preview">
      <div className="settings-preview-label">{label}</div>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontSize: line.bold ? 15 : 12,
            fontWeight: line.bold ? 600 : 400,
            color: line.muted ? 'var(--text-secondary)' : 'var(--text-primary)',
            marginTop: i > 0 ? 2 : 0,
          }}
        >
          {line.text}
        </div>
      ))}
    </div>
  )
}

function InfoRow({ icon, label, value, status }) {
  return (
    <div className="settings-info-row">
      <div className="settings-info-label">
        {icon && icon}
        {label}
      </div>
      <div className={`settings-info-value ${status || ''}`}>{value}</div>
    </div>
  )
}

SettingsPage.propTypes = {
  onProfileUpdate: PropTypes.func,
  onThemeChange: PropTypes.func,
}
