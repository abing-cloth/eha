import { useState, useEffect, useRef } from 'react'
import { ShoppingCart, Plus, Search, Trash2, CheckCircle, Clock, XCircle, Printer, Loader, DollarSign } from 'lucide-react'
import API from '../api'
import SaleForm from './SaleForm'
import Invoice from './Invoice'

export default function SalesPage() {
  const [sales, setSales] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [showInvoice, setShowInvoice] = useState(false)
  const [selectedSaleId, setSelectedSaleId] = useState(null)
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const debounceRef = useRef(null)

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      fetchSales(1, true)
    }, 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [searchTerm, filterStatus])

  const fetchSales = async (page = 1, reset = false) => {
    try {
      if (reset) setLoading(true)
      else setLoadingMore(true)

      const params = { page, limit: 50 }
      if (searchTerm) params.search = searchTerm
      if (filterStatus !== 'all') params.status = filterStatus

      const result = await API.getSales(params)
      setSales(prev => reset ? result.data : [...prev, ...result.data])
      setPagination(result.pagination)
    } catch (error) {
      console.error('Failed to fetch sales:', error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const fetchStats = async () => {
    try {
      const data = await API.getSalesStats()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const loadMore = () => {
    if (pagination.page < pagination.totalPages && !loadingMore) {
      fetchSales(pagination.page + 1, false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus penjualan ini? Stok akan dikembalikan.')) return

    try {
      await API.deleteSale(id)
      fetchSales(1, true)
      fetchStats()
    } catch (error) {
      console.error('Failed to delete sale:', error)
      alert('Gagal menghapus penjualan')
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await API.updateSaleStatus(id, status)
      fetchSales(1, true)
      fetchStats()
    } catch (error) {
      console.error('Failed to update status:', error)
      alert('Gagal update status')
    }
  }

  const handleFormClose = () => {
    setShowForm(false)
    fetchSales(1, true)
    fetchStats()
  }

  const handlePrintInvoice = (saleId) => {
    setSelectedSaleId(saleId)
    setShowInvoice(true)
  }

  const handleCloseInvoice = () => {
    setShowInvoice(false)
    setSelectedSaleId(null)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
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

  const getStatusBadge = (status) => {
    const styles = {
      completed: { bg: 'var(--green-dim)', color: 'var(--green)', icon: CheckCircle, label: 'Selesai' },
      pending: { bg: 'var(--orange-dim)', color: 'var(--orange)', icon: Clock, label: 'Pending' },
      cancelled: { bg: 'var(--red-dim)', color: 'var(--red)', icon: XCircle, label: 'Batal' }
    }
    const style = styles[status] || styles.pending
    const Icon = style.icon

    return (
      <span className="status-badge" style={{ background: style.bg, color: style.color }}>
        <Icon size={12} />
        {style.label}
      </span>
    )
  }

  if (loading && !stats) {
    return <div className="loading">Memuat penjualan...</div>
  }

  const FILTERS = [
    { key: 'all', label: 'Semua' },
    { key: 'pending', label: 'Pending' },
    { key: 'completed', label: 'Selesai' },
  ]

  return (
    <div className="page-content">
      {/* Header */}
      <div className="sales-header">
        <div>
          <h1 className="page-title">
            <ShoppingCart size={24} />
            Penjualan
          </h1>
          <p className="page-subtitle">Kelola transaksi penjualan</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={18} />
          <span>Buat Invoice</span>
        </button>
      </div>

      {/* Stats Row — always 3 columns */}
      {stats && (
        <div className="sales-stats">
          <div className="sales-stat-card">
            <div className="sales-stat-icon" style={{ background: 'color-mix(in srgb, var(--blue) 12%, transparent)', color: 'var(--blue)' }}>
              <ShoppingCart size={18} />
            </div>
            <div className="sales-stat-info">
              <div className="sales-stat-value">{stats.total_sales}</div>
              <div className="sales-stat-label">Penjualan</div>
            </div>
          </div>

          <div className="sales-stat-card">
            <div className="sales-stat-icon" style={{ background: 'color-mix(in srgb, var(--green) 12%, transparent)', color: 'var(--green)' }}>
              <DollarSign size={18} />
            </div>
            <div className="sales-stat-info">
              <div className="sales-stat-value">{formatCurrency(stats.total_revenue)}</div>
              <div className="sales-stat-label">Revenue</div>
            </div>
          </div>

          <div className="sales-stat-card">
            <div className="sales-stat-icon" style={{ background: 'color-mix(in srgb, var(--orange) 12%, transparent)', color: 'var(--orange)' }}>
              <Clock size={18} />
            </div>
            <div className="sales-stat-info">
              <div className="sales-stat-value">{stats.pending_sales}</div>
              <div className="sales-stat-label">Pending</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter + Search */}
      <div className="card">
        <div className="sales-toolbar">
          <div className="sales-filters">
            {FILTERS.map(f => (
              <button
                key={f.key}
                className={`sales-filter-btn ${filterStatus === f.key ? 'active' : ''}`}
                onClick={() => setFilterStatus(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="search-box page-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Cari penjualan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tanggal</th>
                <th>Customer</th>
                <th>Platform</th>
                <th>No. Resi</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(sale => (
                <tr key={sale.id}>
                  <td className="td-id">#{sale.id}</td>
                  <td style={{ fontSize: 12 }}>{formatDate(sale.sale_date)}</td>
                  <td>{sale.customer_name || 'Walk-in'}</td>
                  <td>
                    {sale.source ? (
                      <span style={{
                        padding: '3px 10px',
                        background: 'var(--accent-dim)',
                        color: 'var(--accent)',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}>
                        {sale.source}
                      </span>
                    ) : '-'}
                  </td>
                  <td>
                    {sale.tracking_number ? (
                      <code style={{
                        padding: '3px 8px',
                        background: 'var(--bg-elevated)',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }}>
                        {sale.tracking_number}
                      </code>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </td>
                  <td>{sale.items_count} item</td>
                  <td style={{ fontWeight: 600, fontFamily: 'var(--font-display)', color: 'var(--green)' }}>
                    {formatCurrency(sale.total_amount)}
                  </td>
                  <td>{getStatusBadge(sale.status)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon"
                        onClick={() => handlePrintInvoice(sale.id)}
                        title="Print Invoice"
                        style={{ color: 'var(--blue)' }}
                      >
                        <Printer size={16} />
                      </button>
                      {sale.status === 'pending' && (
                        <button
                          className="btn-icon"
                          onClick={() => handleStatusChange(sale.id, 'completed')}
                          title="Tandai Selesai"
                          style={{ color: 'var(--green)' }}
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDelete(sale.id)}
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

          {sales.length === 0 && (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              {searchTerm || filterStatus !== 'all' ? 'Tidak ada hasil yang sesuai filter' : 'Belum ada penjualan'}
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
            {loadingMore ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Memuat...</> : `Muat Lainnya (${sales.length}/${pagination.total})`}
          </button>
        </div>
      )}

      {showForm && (
        <SaleForm onClose={handleFormClose} />
      )}

      {showInvoice && selectedSaleId && (
        <Invoice saleId={selectedSaleId} onClose={handleCloseInvoice} />
      )}
    </div>
  )
}
