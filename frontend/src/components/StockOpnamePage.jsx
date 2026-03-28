import { useState, useEffect, useRef } from 'react'
import { ClipboardCheck, Plus, Search, Eye, Trash2, CheckCircle, Clock, Loader } from 'lucide-react'
import API from '../api'
import StockOpnameForm from './StockOpnameForm'
import StockOpnameCounter from './StockOpnameCounter'

export default function StockOpnamePage() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [selectedSession, setSelectedSession] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const debounceRef = useRef(null)

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      fetchSessions(1, true)
    }, 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [searchTerm])

  const fetchSessions = async (page = 1, reset = false) => {
    try {
      if (reset) setLoading(true)
      else setLoadingMore(true)

      const params = { page, limit: 50 }
      if (searchTerm) params.search = searchTerm

      const result = await API.getOpnameSessions(params)
      setSessions(prev => reset ? result.data : [...prev, ...result.data])
      setPagination(result.pagination)
    } catch (error) {
      console.error('Failed to fetch sessions:', error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const loadMore = () => {
    if (pagination.page < pagination.totalPages && !loadingMore) {
      fetchSessions(pagination.page + 1, false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus sesi stock opname ini?')) return
    try {
      await API.deleteOpnameSession(id)
      fetchSessions(1, true)
    } catch (error) {
      alert('Gagal menghapus sesi')
    }
  }

  const handleFormClose = () => {
    setShowForm(false)
    fetchSessions(1, true)
  }

  const handleCounterClose = () => {
    setSelectedSession(null)
    fetchSessions(1, true)
  }

  const getStatusBadge = (status) => {
    const styles = {
      completed: { bg: 'var(--green)', icon: CheckCircle, text: 'Selesai' },
      in_progress: { bg: 'var(--blue)', icon: Clock, text: 'Berlangsung' },
      draft: { bg: 'var(--orange)', icon: Clock, text: 'Draft' },
      cancelled: { bg: 'var(--red)', icon: Clock, text: 'Dibatalkan' }
    }
    const style = styles[status] || styles.draft
    const Icon = style.icon

    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '4px 10px',
        background: style.bg,
        color: 'white',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '600'
      }}>
        <Icon size={14} />
        {style.text}
      </span>
    )
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) return <div className="loading">Loading stock opname...</div>

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <ClipboardCheck size={32} />
            Stock Opname
          </h1>
          <p className="page-subtitle">Penghitungan dan rekonsiliasi stok fisik</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={20} />
          Buat Sesi Baru
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Cari sesi stock opname..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Sesi</th>
                <th>Zona</th>
                <th>Status</th>
                <th>Total Item</th>
                <th>Varian</th>
                <th>Dimulai Oleh</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map(session => (
                <tr key={session.id}>
                  <td className="font-semibold">{session.session_name}</td>
                  <td>{session.zone_name || 'Semua Zona'}</td>
                  <td>{getStatusBadge(session.status)}</td>
                  <td>{session.total_items_counted || 0}</td>
                  <td>
                    {session.variance_count > 0 ? (
                      <span style={{ color: 'var(--orange)', fontWeight: '600' }}>
                        {session.variance_count} item
                      </span>
                    ) : (
                      <span style={{ color: 'var(--green)' }}>Cocok</span>
                    )}
                  </td>
                  <td>{session.started_by}</td>
                  <td>{formatDate(session.started_at)}</td>
                  <td>
                    <div className="action-buttons">
                      {session.status !== 'completed' && (
                        <button
                          className="btn-icon"
                          onClick={() => setSelectedSession(session)}
                          title="Lanjutkan Hitung"
                        >
                          <Eye size={16} />
                        </button>
                      )}
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDelete(session.id)}
                        title="Hapus"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {sessions.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              {searchTerm ? 'Tidak ada sesi yang sesuai dengan pencarian' : 'Belum ada sesi stock opname'}
            </div>
          )}
        </div>
      </div>

      {/* Load More */}
      {pagination.page < pagination.totalPages && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button
            className="btn-secondary"
            onClick={loadMore}
            disabled={loadingMore}
            style={{ padding: '10px 32px', fontSize: '14px' }}
          >
            {loadingMore ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Memuat...</> : `Muat Lebih Banyak (${sessions.length} / ${pagination.total})`}
          </button>
        </div>
      )}

      {showForm && <StockOpnameForm onClose={handleFormClose} />}
      {selectedSession && (
        <StockOpnameCounter session={selectedSession} onClose={handleCounterClose} />
      )}
    </div>
  )
}
