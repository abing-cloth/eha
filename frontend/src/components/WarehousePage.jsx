import { useState, useEffect, useRef, useMemo } from 'react'
import { Warehouse, MapPin, Box, Search, Plus, Edit2, Trash2, AlertTriangle, Loader, PackagePlus, PanelLeftClose, PanelLeftOpen, ChevronLeft } from 'lucide-react'
import API from '../api'
import WarehouseProductForm from './WarehouseProductForm'
import ReceivingForm from './ReceivingForm'
import { formatCurrency } from '../utils/formatting'
import { SKU_FILTERS, SKU_FILTER_LABELS, EMPTY_FILTERS, matchesSkuFilters, hasActiveSkuFilters } from '../utils/skuFilter'

export default function WarehousePage({ currentUser }) {
  const [zones, setZones] = useState([])
  const [selectedZone, setSelectedZone] = useState(null)
  const [products, setProducts] = useState([])
  const [sizes, setSizes] = useState([])
  const [filters, setFilters] = useState({ size: '', search: '' })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [showProductForm, setShowProductForm] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [showReceivingForm, setShowReceivingForm] = useState(false)
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [skuFilters, setSkuFilters] = useState(EMPTY_FILTERS)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const debounceRef = useRef(null)

  useEffect(() => {
    fetchZones()
    fetchSizes()
  }, [])

  // Debounced search + size filter
  useEffect(() => {
    if (!selectedZone) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      fetchZoneProducts(1, true)
    }, 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [selectedZone, filters])

  const fetchZones = async () => {
    try {
      const data = await API.getWarehouseZones()
      setZones(data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch zones:', error)
      setLoading(false)
    }
  }

  const fetchSizes = async () => {
    try {
      const data = await API.getSizes()
      setSizes(data)
    } catch (error) {
      console.error('Failed to fetch sizes:', error)
    }
  }

  const fetchZoneProducts = async (page = 1, reset = false) => {
    if (!selectedZone) return
    try {
      if (reset) setLoadingMore(false)
      else setLoadingMore(true)

      const params = { page, limit: 50 }
      if (filters.search) params.search = filters.search
      if (filters.size) params.size = filters.size

      const data = await API.getZoneProducts(selectedZone.id, params)
      setProducts(prev => reset ? data.data : [...prev, ...data.data])
      setPagination(data.pagination)
    } catch (error) {
      console.error('Failed to fetch zone products:', error)
    } finally {
      setLoadingMore(false)
    }
  }

  const loadMore = () => {
    if (pagination.page < pagination.totalPages && !loadingMore) {
      fetchZoneProducts(pagination.page + 1, false)
    }
  }

  const hasSkuFilter = hasActiveSkuFilters(skuFilters)
  const filteredProducts = useMemo(() => {
    if (!hasSkuFilter) return products
    return products.filter(p => matchesSkuFilters(p.sku, skuFilters))
  }, [products, skuFilters, hasSkuFilter])

  const getUtilizationColor = (utilization) => {
    if (utilization >= 90) return 'var(--orange)'
    if (utilization >= 70) return 'var(--blue)'
    return 'var(--green)'
  }

  const handleAddProduct = () => {
    setSelectedProduct(null)
    setShowProductForm(true)
  }

  const handleEditProduct = (product) => {
    setSelectedProduct(product)
    setShowProductForm(true)
  }

  const handleRemoveProduct = async (product) => {
    if (!confirm(`Hapus ${product.name} dari zona ini? Stok tetap dipertahankan.`)) return

    try {
      await API.updateProduct(product.id, { zone_id: null })
      fetchZones()
      fetchZoneProducts(1, true)
    } catch (error) {
      alert('Gagal menghapus produk dari zona: ' + error.message)
    }
  }

  const handleFormClose = () => {
    setShowProductForm(false)
    setSelectedProduct(null)
    fetchZones()
    if (selectedZone) {
      fetchZoneProducts(1, true)
    }
  }

  if (loading) return <div className="loading">Loading warehouse...</div>

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Warehouse size={32} />
            Gudang
          </h1>
          <p className="page-subtitle">Manajemen zona dan lokasi gudang</p>
        </div>
        <button className="btn-primary btn-success" onClick={() => setShowReceivingForm(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <PackagePlus size={18} />
          Terima Stok
        </button>
      </div>

      <div className="warehouse-layout" style={{ gridTemplateColumns: sidebarOpen ? '260px 1fr' : '0 1fr' }}>
        {/* Zone List Sidebar */}
        <div className={`card wh-zone-list ${selectedZone ? 'wh-zone-hidden-mobile' : ''}`} style={{ padding: '12px', overflow: 'hidden', transition: 'all 0.3s ease', opacity: sidebarOpen ? 1 : 0 }}>
          <div style={{ padding: '4px 4px 12px', fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
            Zona Gudang
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {zones.map(zone => (
              <div
                key={zone.id}
                onClick={() => { setSelectedZone(zone); setSidebarOpen(false) }}
                style={{
                  padding: '12px',
                  background: selectedZone?.id === zone.id ? 'var(--accent-dim)' : 'var(--bg-elevated)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  border: selectedZone?.id === zone.id ? '2px solid var(--accent)' : '2px solid transparent',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <div style={{
                    padding: '6px',
                    background: getUtilizationColor(parseFloat(zone.utilization)),
                    borderRadius: '6px',
                    color: 'white'
                  }}>
                    <MapPin size={14} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '600', fontSize: '13px', color: 'var(--text-primary)' }}>
                      {zone.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {zone.location || 'Lokasi belum diset'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {zone.current_stock} / {zone.capacity}
                  </span>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: '700',
                    color: getUtilizationColor(parseFloat(zone.utilization))
                  }}>
                    {parseFloat(zone.utilization).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Zone Products Panel */}
        <div className={`card wh-product-panel ${!selectedZone ? 'wh-panel-hidden-mobile' : ''}`}>
          {selectedZone ? (
            <>
              {/* Header row: back/toggle + zone name + add button */}
              <div className="wh-header-row">
                <button type="button" className="wh-sidebar-toggle" onClick={() => setSidebarOpen(o => !o)}
                  title={sidebarOpen ? 'Sembunyikan' : 'Tampilkan'}>
                  {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
                </button>
                <button type="button" className="wh-back-btn" onClick={() => setSelectedZone(null)}>
                  <ChevronLeft size={16} />
                  <span>{selectedZone?.name}</span>
                </button>
                <div className="wh-header-spacer" />
                <span className="wh-product-count">
                  {hasSkuFilter ? `${filteredProducts.length}/${products.length}` : `${products.length}/${pagination.total}`}
                </span>
                <button className="btn-primary wh-add-btn" onClick={handleAddProduct}>
                  <Plus size={16} /> Tambah
                </button>
              </div>

              {/* Search + size filter row */}
              <div className="wh-search-row">
                <div className="search-box page-search" style={{ flex: 1 }}>
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Cari produk..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  />
                </div>
                <select
                  className="wh-size-select"
                  value={filters.size}
                  onChange={(e) => setFilters({ ...filters, size: e.target.value })}
                >
                  <option value="">Semua Ukuran</option>
                  {sizes.map(size => (
                    <option key={size.size_code} value={size.size_code}>
                      {size.size_value}cm ({size.product_count})
                    </option>
                  ))}
                </select>
              </div>

              {/* SKU Filters — grid */}
              <div className="wh-sku-filters">
                {Object.entries(SKU_FILTERS).map(([key, options]) => (
                  <select
                    key={key}
                    className={`catalog-filter-select ${skuFilters[key] ? 'active' : ''}`}
                    value={skuFilters[key]}
                    onChange={(e) => setSkuFilters(prev => ({ ...prev, [key]: e.target.value }))}
                  >
                    <option value="">{SKU_FILTER_LABELS[key]}: Semua</option>
                    {options.filter(o => o.value).map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ))}
                {hasSkuFilter && (
                  <button className="catalog-filter-reset" onClick={() => setSkuFilters(EMPTY_FILTERS)}>Reset</button>
                )}
              </div>

              <div className="table-container" style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ fontSize: '13px' }}>
                  <thead>
                    <tr>
                      <th>Nama Produk</th>
                      <th style={{ textAlign: 'center' }}>Stok</th>
                      <th style={{ textAlign: 'right' }}>Harga</th>
                      <th style={{ textAlign: 'center' }}>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(product => {
                      const isLowStock = product.quantity <= product.min_stock
                      return (
                        <tr key={product.id}>
                          <td>
                            <div style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={product.name}>
                              {product.name}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                              {product.category_name}
                            </div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ fontWeight: 600, color: isLowStock ? 'var(--red)' : 'var(--text-primary)' }}>
                              {product.quantity} <span style={{ fontSize: '10px', fontWeight: 400, color: 'var(--text-secondary)' }}>{(product.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}</span>
                            </div>
                            <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                              min: {product.min_stock}
                            </div>
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            {formatCurrency(product.price)}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {isLowStock ? (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '3px 8px',
                                background: 'var(--red)',
                                color: 'white',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: '600'
                              }}>
                                <AlertTriangle size={10} />
                                Low
                              </span>
                            ) : (
                              <span style={{
                                padding: '3px 8px',
                                background: 'var(--green)',
                                color: 'white',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: '600'
                              }}>
                                OK
                              </span>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button
                                className="btn-icon"
                                onClick={() => handleEditProduct(product)}
                                title="Edit"
                                style={{ width: '28px', height: '28px' }}
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                className="btn-icon btn-danger"
                                onClick={() => handleRemoveProduct(product)}
                                title="Hapus dari Zona"
                                style={{ width: '28px', height: '28px' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {filteredProducts.length === 0 && (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    {filters.search || filters.size || hasSkuFilter ? 'Tidak ada produk yang sesuai dengan filter' : 'Zona ini kosong'}
                  </div>
                )}
              </div>

              {/* Load More */}
              {pagination.page < pagination.totalPages && (
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <button
                    className="btn-secondary"
                    onClick={loadMore}
                    disabled={loadingMore}
                    style={{ padding: '10px 32px', fontSize: '14px' }}
                  >
                    {loadingMore ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Memuat...</> : `Muat Lebih Banyak (${products.length} / ${pagination.total})`}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <Box size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
              <p>Pilih zona di sebelah kiri untuk melihat detail produk</p>
            </div>
          )}
        </div>
      </div>

      {showProductForm && (
        <WarehouseProductForm
          product={selectedProduct}
          defaultZoneId={selectedZone?.id}
          onClose={handleFormClose}
          onSave={handleFormClose}
        />
      )}

      {showReceivingForm && (
        <ReceivingForm
          onClose={() => setShowReceivingForm(false)}
          onSave={() => { setShowReceivingForm(false); fetchZones(); if (selectedZone) fetchZoneProducts(1, true); }}
          currentUser={currentUser}
        />
      )}
    </div>
  )
}
