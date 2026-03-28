import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit, Trash2, Search, Package, ChevronDown, ChevronRight } from 'lucide-react'
import API from '../api'
import CatalogForm from './CatalogForm'
import { formatCurrency } from '../utils/formatting'
import { SKU_FILTERS, SKU_FILTER_LABELS, EMPTY_FILTERS, matchesSkuFilters, hasActiveSkuFilters } from '../utils/skuFilter'

export default function CatalogPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [collapsedGroups, setCollapsedGroups] = useState({})
  const [skuFilters, setSkuFilters] = useState(EMPTY_FILTERS)

  useEffect(() => { fetchInitial() }, [])

  const fetchInitial = async () => {
    try {
      const [allProducts, categoriesData, suppliersData] = await Promise.all([
        API.getAllProducts(), API.getCategories(), API.getSuppliers()
      ])
      setProducts(allProducts)
      setCategories(categoriesData)
      setSuppliers(suppliersData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchData = async () => {
    try {
      const allProducts = await API.getAllProducts()
      setProducts(allProducts)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }

  const hasActiveFilters = hasActiveSkuFilters(skuFilters)

  // Category tabs
  const tabs = useMemo(() => {
    return categories.map(c => ({ id: String(c.id), name: c.name, color: c.color }))
  }, [categories])

  // Group products by category
  const grouped = useMemo(() => {
    const search = searchTerm.toLowerCase()
    let filtered = products

    // Category tab filter
    if (activeTab !== 'all') {
      filtered = filtered.filter(p => String(p.category_id) === activeTab)
    }

    // Search filter
    if (search) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search)
      )
    }

    // SKU filters
    if (hasActiveFilters) {
      filtered = filtered.filter(p => matchesSkuFilters(p.sku, skuFilters))
    }

    const groups = {}
    for (const p of filtered) {
      const key = p.category_name || 'Lainnya'
      if (!groups[key]) groups[key] = { color: p.category_color || '#6C5CE7', products: [] }
      groups[key].products.push(p)
    }
    return groups
  }, [products, searchTerm, activeTab, skuFilters, hasActiveFilters])

  const totalFiltered = Object.values(grouped).reduce((sum, g) => sum + g.products.length, 0)

  const toggleGroup = (name) => {
    setCollapsedGroups(prev => ({ ...prev, [name]: !prev[name] }))
  }

  const handleAddProduct = () => { setEditingProduct(null); setShowForm(true) }
  const handleEditProduct = (product) => { setEditingProduct(product); setShowForm(true) }
  const handleDeleteProduct = async (product) => {
    if (!confirm(`Hapus produk ${product.name}?`)) return
    try { await API.deleteProduct(product.id); fetchData() }
    catch (error) { alert('Gagal menghapus produk: ' + error.message) }
  }

  const getStockColor = (p) => {
    if (p.quantity <= 0) return 'var(--red)'
    if (p.quantity <= p.min_stock) return 'var(--orange)'
    return 'var(--green)'
  }

  const getStockPercent = (p) => {
    if (p.quantity <= 0) return 0
    const max = Math.max(p.min_stock * 3, p.quantity)
    return Math.min((p.quantity / max) * 100, 100)
  }

  if (loading) return <div className="loading">Loading catalog...</div>

  return (
    <div className="page-content">
      <div className="catalog-header">
        <div>
          <h1 className="page-title"><Package size={24} /> Katalog Produk</h1>
          <p className="page-subtitle">Master data produk untuk referensi</p>
        </div>
        <button className="btn-primary" onClick={handleAddProduct}>
          <Plus size={18} /> <span>Tambah Produk</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="catalog-tabs">
        <button
          className={`catalog-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          Semua <span className="catalog-tab-count">{products.length}</span>
        </button>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`catalog-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            style={activeTab === tab.id ? { background: tab.color, borderColor: tab.color } : {}}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* SKU Filters */}
      <div className="catalog-filters">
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
        {hasActiveFilters && (
          <button className="catalog-filter-reset" onClick={() => setSkuFilters(EMPTY_FILTERS)}>
            Reset
          </button>
        )}
      </div>

      {/* Active filter tags */}
      {hasActiveFilters && (
        <div className="catalog-filter-tags">
          <span className="catalog-filter-tags-label">Filter:</span>
          {Object.entries(skuFilters).filter(([, v]) => v).map(([key, value]) => {
            const label = SKU_FILTERS[key]?.find(o => o.value === value)?.label ?? value
            return (
              <span key={key} className="catalog-filter-tag">
                {label}
                <button type="button" onClick={() => setSkuFilters(prev => ({ ...prev, [key]: '' }))}>×</button>
              </span>
            )
          })}
        </div>
      )}

      {/* Search + Count */}
      <div className="catalog-search-row">
        <div className="search-box page-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Cari SKU atau nama..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="catalog-count">
          <strong>{totalFiltered}</strong> produk
        </span>
      </div>

      {/* Product Groups */}
      {Object.keys(grouped).length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          {searchTerm ? 'Tidak ada produk yang ditemukan' : 'Belum ada produk'}
        </div>
      ) : (
        Object.entries(grouped).map(([categoryName, group]) => {
          const isCollapsed = collapsedGroups[categoryName]
          return (
            <div key={categoryName} style={{ marginBottom: '24px' }}>
              {/* Category Header */}
              <div
                onClick={() => toggleGroup(categoryName)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  marginBottom: isCollapsed ? 0 : '12px', cursor: 'pointer',
                  padding: '10px 16px', borderRadius: '10px',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                }}
              >
                <div style={{
                  width: '4px', height: '24px', borderRadius: '2px',
                  background: group.color, flexShrink: 0,
                }} />
                {isCollapsed
                  ? <ChevronRight size={18} style={{ color: 'var(--text-secondary)' }} />
                  : <ChevronDown size={18} style={{ color: 'var(--text-secondary)' }} />
                }
                <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)', flex: 1 }}>
                  {categoryName}
                </span>
                <span style={{
                  fontSize: '12px', padding: '2px 10px', borderRadius: '12px',
                  background: group.color + '22', color: group.color, fontWeight: 600,
                }}>
                  {group.products.length} produk
                </span>
              </div>

              {/* Product Grid */}
              {!isCollapsed && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: '12px',
                }}>
                  {group.products.map(product => (
                    <div key={product.id} style={{
                      background: 'var(--bg-card)', border: '1px solid var(--border)',
                      borderRadius: '10px', padding: '14px', transition: 'all 0.2s',
                      display: 'flex', flexDirection: 'column', gap: '8px',
                    }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = group.color
                        e.currentTarget.style.boxShadow = `0 0 0 1px ${group.color}33`
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border)'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    >
                      {/* Name */}
                      <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.3, minHeight: '34px' }}>
                        {product.name}
                      </div>

                      {/* Price */}
                      <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--green)' }}>
                        {formatCurrency(product.price)}
                      </div>

                      {/* Stock bar */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Stok</span>
                          <span style={{ fontSize: '11px', fontWeight: 600, color: getStockColor(product) }}>
                            {product.quantity} {(product.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}
                          </span>
                        </div>
                        <div style={{
                          height: '4px', borderRadius: '2px', background: 'var(--bg-elevated)', overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%', borderRadius: '2px',
                            width: `${getStockPercent(product)}%`,
                            background: getStockColor(product),
                            transition: 'width 0.3s',
                          }} />
                        </div>
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                        <button className="btn-icon" onClick={() => handleEditProduct(product)}
                          style={{ flex: 1, height: '30px', fontSize: '11px', gap: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Edit">
                          <Edit size={13} /> Edit
                        </button>
                        <button className="btn-icon btn-danger" onClick={() => handleDeleteProduct(product)}
                          style={{ width: '30px', height: '30px' }}
                          title="Hapus">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })
      )}

      {showForm && (
        <CatalogForm
          product={editingProduct}
          categories={categories}
          suppliers={suppliers}
          onClose={() => setShowForm(false)}
          onSave={() => { fetchData(); setShowForm(false) }}
        />
      )}
    </div>
  )
}
