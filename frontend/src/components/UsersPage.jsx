import { useState, useEffect } from 'react'
import { Users, Plus, Edit2, Trash2, Shield, ShieldCheck, ShieldAlert, X, Save, Eye, EyeOff } from 'lucide-react'
import API from '../api'
import PropTypes from 'prop-types'

const ROLE_CONFIG = {
  owner: { label: 'Owner', icon: ShieldAlert, color: 'var(--orange)', bg: 'var(--orange-dim)', desc: 'Akses penuh, kelola semua termasuk user' },
  admin: { label: 'Admin', icon: ShieldCheck, color: 'var(--accent)', bg: 'var(--accent-dim)', desc: 'Kelola inventory, tidak bisa kelola user' },
  staff: { label: 'Staff', icon: Shield, color: 'var(--text-secondary)', bg: 'rgba(74,85,104,0.15)', desc: 'Hanya lihat data, tidak bisa edit' },
}

export default function UsersPage({ currentUser }) {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    try {
      const data = await API.getUsers()
      setUsers(data)
    } catch (err) {
      console.error('Failed to fetch users:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (user) => {
    if (user.id === currentUser?.id) return alert('Tidak bisa menghapus diri sendiri')
    if (!confirm(`Hapus user "${user.full_name}"?`)) return
    try {
      await API.deleteUser(user.id)
      fetchUsers()
    } catch (err) {
      alert('Gagal menghapus user: ' + err.message)
    }
  }

  const handleToggleActive = async (user) => {
    if (user.id === currentUser?.id) return alert('Tidak bisa menonaktifkan diri sendiri')
    try {
      await API.updateUser(user.id, { is_active: !user.is_active })
      fetchUsers()
    } catch (err) {
      alert('Gagal update user: ' + err.message)
    }
  }

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title"><Users size={28} /> Kelola Pengguna</h1>
          <p className="page-subtitle">{users.length} user terdaftar</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditUser(null); setShowForm(true) }}>
          <Plus size={16} /> Tambah User
        </button>
      </div>

      {/* Role Legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {Object.entries(ROLE_CONFIG).map(([key, cfg]) => (
          <div key={key} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 14px', background: cfg.bg, borderRadius: 8, fontSize: 12
          }}>
            <cfg.icon size={14} style={{ color: cfg.color }} />
            <span style={{ fontWeight: 600, color: cfg.color }}>{cfg.label}</span>
            <span style={{ color: 'var(--text-muted)' }}>{cfg.desc}</span>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card">
        {loading ? (
          <div className="loading">Memuat data user...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Login Terakhir</th>
                  <th>Dibuat</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => {
                  const cfg = ROLE_CONFIG[user.role] || ROLE_CONFIG.staff
                  const RoleIcon = cfg.icon
                  return (
                    <tr key={user.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: 8,
                            background: cfg.bg, color: cfg.color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 13, flexShrink: 0
                          }}>
                            {user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{user.full_name}</div>
                          </div>
                        </div>
                      </td>
                      <td><code style={{ fontSize: 12, color: 'var(--accent-light)' }}>{user.username}</code></td>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 10px', borderRadius: 6, fontSize: 11,
                          fontWeight: 600, background: cfg.bg, color: cfg.color
                        }}>
                          <RoleIcon size={12} /> {cfg.label}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                            background: user.is_active ? 'var(--green-dim)' : 'var(--red-dim)',
                            color: user.is_active ? 'var(--green)' : 'var(--red)',
                            cursor: user.id !== currentUser?.id ? 'pointer' : 'default'
                          }}
                          onClick={() => handleToggleActive(user)}
                        >
                          {user.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="td-time">{formatDate(user.last_login)}</td>
                      <td className="td-time">{formatDate(user.created_at)}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon" onClick={() => { setEditUser(user); setShowForm(true) }} title="Edit">
                            <Edit2 size={14} />
                          </button>
                          {user.id !== currentUser?.id && (
                            <button className="btn-icon btn-danger" onClick={() => handleDelete(user)} title="Hapus">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <UserForm
          user={editUser}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); fetchUsers() }}
        />
      )}
    </div>
  )
}

function UserForm({ user, onClose, onSaved }) {
  const isEdit = !!user
  const [form, setForm] = useState({
    username: user?.username || '',
    full_name: user?.full_name || '',
    role: user?.role || 'staff',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.username.trim() || !form.full_name.trim()) {
      setError('Username dan nama lengkap wajib diisi')
      return
    }
    if (!isEdit && !form.password) {
      setError('Password wajib diisi untuk user baru')
      return
    }
    if (form.password && form.password.length < 4) {
      setError('Password minimal 4 karakter')
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        const data = { full_name: form.full_name, role: form.role }
        if (form.password) data.password = form.password
        await API.updateUser(user.id, data)
      } else {
        await API.createUser(form)
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit User' : 'Tambah User Baru'}</h2>
          <button className="close-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder="contoh: admin1"
                disabled={isEdit}
                autoFocus={!isEdit}
              />
            </div>

            <div className="form-group">
              <label>Nama Lengkap</label>
              <input
                type="text"
                value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                placeholder="contoh: Siti Rahayu"
              />
            </div>

            <div className="form-group">
              <label>Role / Hak Akses</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="staff">Staff — Hanya lihat</option>
                <option value="admin">Admin — Kelola inventory</option>
                <option value="owner">Owner — Akses penuh</option>
              </select>
            </div>

            <div className="form-group">
              <label>{isEdit ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password'}</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder={isEdit ? 'Kosongkan jika tidak diubah' : 'Minimal 4 karakter'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Batal</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

UsersPage.propTypes = {
  currentUser: PropTypes.shape({ id: PropTypes.number, role: PropTypes.string }),
}
