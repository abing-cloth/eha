import { X, Save, Plus } from 'lucide-react'
import { useState, useEffect } from 'react'
import API from '../api'
import { formatNumberWithThousands, parseFormattedNumber } from '../utils/formatting'
import PropTypes from 'prop-types'

const COLOR_OPTIONS = [
  '#FF1493', '#9370DB', '#6C5CE7', '#00D68F', '#54A0FF',
  '#FDCB6E', '#FF6B9D', '#00CECE', '#E17055', '#636E72',
]

export default function CatalogForm({ product, categories, suppliers, onClose, onSave }) {
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    category_id: '',
    supplier_id: '',
    price: 0
  })

  const [priceDisplay, setPriceDisplay] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showNewCategory, setShowNewCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryColor, setNewCategoryColor] = useState('#6C5CE7')
  const [creatingCategory, setCreatingCategory] = useState(false)

  useEffect(() => {
    if (product) {
      setFormData({
        sku: product.sku || '',
        name: product.name || '',
        description: product.description || '',
        category_id: product.category_id || '',
        supplier_id: product.supplier_id || '',
        price: product.price || 0
      })
      // Initialize price display with formatted value
      setPriceDisplay(product.price ? formatNumberWithThousands(product.price) : '')
    }
  }, [product])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Only update master data fields
      const catalogData = {
        sku: formData.sku,
        name: formData.name,
        description: formData.description,
        category_id: Number.parseInt(formData.category_id, 10),
        supplier_id: formData.supplier_id ? Number.parseInt(formData.supplier_id, 10) : null,
        price: Number.parseFloat(formData.price)
      }

      if (product) {
        // Update existing product (master data only)
        await API.updateProduct(product.id, catalogData)
      } else {
        // Create new product (without warehouse fields)
        await API.createProduct(catalogData)
      }

      onSave()
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number.parseFloat(value) || 0 : value
    }))
  }

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return
    setCreatingCategory(true)
    try {
      const created = await API.createCategory({ name: newCategoryName.trim(), color: newCategoryColor })
      setFormData(prev => ({ ...prev, category_id: created.id }))
      if (onSave) onSave() // Trigger parent to refetch categories
      setShowNewCategory(false)
      setNewCategoryName('')
    } catch (err) {
      setError(err.message || 'Gagal membuat kategori')
    } finally {
      setCreatingCategory(false)
    }
  }

  const handlePriceChange = (e) => {
    const inputValue = e.target.value

    // Parse the formatted input to get numeric value
    const numericValue = parseFormattedNumber(inputValue)

    // Update the actual form data with numeric value
    setFormData(prev => ({
      ...prev,
      price: numericValue
    }))

    // Update the display value with formatted version
    setPriceDisplay(inputValue ? formatNumberWithThousands(inputValue) : '')
  }

  return (
    <div className="modal-overlay" role="none" onClick={onClose} onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}>
      <div className="modal-content" role="none" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2>{product ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="catalog-sku">SKU *</label>
              <input
                id="catalog-sku"
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                required
                disabled={!!product}
                placeholder="Misal: 0040-EXT-H_N-P"
              />
              {!product && (
                <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                  Format: 00XX (ukuran cm) - kode produk
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="catalog-name">Nama Produk *</label>
              <input
                id="catalog-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Misal: Extension Natural Premium 40cm"
              />
            </div>

            <div className="form-group">
              <label htmlFor="catalog-category">Kategori *</label>
              {showNewCategory ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nama kategori baru..."
                    autoFocus
                  />
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Warna:</span>
                    {COLOR_OPTIONS.map(c => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setNewCategoryColor(c)}
                        style={{
                          width: '20px', height: '20px', borderRadius: '50%',
                          background: c, cursor: 'pointer', padding: 0,
                          border: newCategoryColor === c ? '2px solid var(--text-primary)' : '2px solid transparent',
                        }}
                        aria-label={`Pilih warna ${c}`}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button" className="btn-primary"
                      onClick={handleCreateCategory}
                      disabled={creatingCategory || !newCategoryName.trim()}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      {creatingCategory ? 'Menyimpan...' : 'Simpan Kategori'}
                    </button>
                    <button
                      type="button" className="btn-secondary"
                      onClick={() => { setShowNewCategory(false); setNewCategoryName('') }}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <select
                    id="catalog-category"
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowNewCategory(true)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--accent)', fontSize: '12px', fontWeight: 500,
                      display: 'flex', alignItems: 'center', gap: '4px',
                      marginTop: '4px', padding: 0,
                    }}
                  >
                    <Plus size={12} /> Kategori Baru
                  </button>
                </>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="catalog-supplier">Supplier</label>
              <select
                id="catalog-supplier"
                name="supplier_id"
                value={formData.supplier_id}
                onChange={handleChange}
              >
                <option value="">Pilih Supplier (Opsional)</option>
                {suppliers.map(supplier => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="catalog-price">Harga (IDR) *</label>
              <input
                id="catalog-price"
                type="text"
                name="price"
                value={priceDisplay}
                onChange={handlePriceChange}
                required
                placeholder="250.000"
                inputMode="numeric"
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="catalog-desc">Deskripsi</label>
              <textarea
                id="catalog-desc"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="Deskripsi produk..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Save size={16} />
              {loading && 'Menyimpan...'}
              {!loading && (product ? 'Update' : 'Simpan')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

CatalogForm.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.number,
    sku: PropTypes.string,
    name: PropTypes.string,
    description: PropTypes.string,
    category_id: PropTypes.number,
    supplier_id: PropTypes.number,
    price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  }),
  categories: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
  })).isRequired,
  suppliers: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
  })).isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
}
