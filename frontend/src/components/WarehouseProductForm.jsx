import { X, Save, Package } from 'lucide-react'
import { useState, useEffect } from 'react'
import API from '../api'
import ProductPicker from './ProductPicker'
import PropTypes from 'prop-types'

export default function WarehouseProductForm({ product, defaultZoneId, onClose, onSave }) {
  const [zones, setZones] = useState([])
  const [catalogProducts, setCatalogProducts] = useState([])
  const [formData, setFormData] = useState({
    product_id: '',
    zone_id: defaultZoneId || '',
    quantity: 0,
    min_stock: 300
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getUnit = () => {
    const name = (product?.name || product?.category_name || '').toLowerCase()
    if (name.includes('extension')) return 'helai'
    if (name.includes('clip')) return 'pcs'
    return 'pcs'
  }

  useEffect(() => {
    fetchZones()
    if (product) {
      // Editing existing product in warehouse
      setFormData({
        product_id: product.id,
        zone_id: product.zone_id || '',
        quantity: product.quantity || 0,
        min_stock: product.min_stock || ((product.name || '').toLowerCase().includes('extension') ? 300 : 1)
      })
    } else {
      // Adding new product to warehouse - fetch catalog products
      fetchCatalogProducts()
    }
  }, [product])

  const fetchZones = async () => {
    try {
      const data = await API.getWarehouseZones()
      setZones(data)
    } catch (error) {
      console.error('Failed to fetch zones:', error)
    }
  }

  const fetchCatalogProducts = async () => {
    try {
      const data = await API.getAllProducts()
      // Filter products that are not yet assigned to any zone
      setCatalogProducts(data.filter(p => !p.zone_id))
    } catch (error) {
      console.error('Failed to fetch catalog products:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!product && !formData.product_id) {
      setError('Pilih produk terlebih dahulu')
      return
    }
    setLoading(true)
    setError('')

    try {
      const warehouseData = {
        zone_id: parseInt(formData.zone_id),
        quantity: parseInt(formData.quantity),
        min_stock: parseInt(formData.min_stock)
      }

      if (product) {
        // Update existing product's warehouse info
        await API.updateProduct(product.id, warehouseData)
      } else {
        // Assign catalog product to warehouse zone
        await API.updateProduct(parseInt(formData.product_id), warehouseData)
      }

      onSave()
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data gudang')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }))
  }

  const handleProductSelect = (selectedProduct) => {
    setFormData(prev => ({
      ...prev,
      product_id: selectedProduct ? selectedProduct.id : ''
    }))
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2>
            <Package size={24} style={{ marginRight: '8px' }} />
            {product ? 'Edit Produk di Gudang' : 'Tambah Produk ke Gudang'}
          </h2>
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
            {!product && (
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Produk dari Katalog *</label>
                <ProductPicker
                  products={catalogProducts}
                  value={formData.product_id}
                  onChange={handleProductSelect}
                />
                {catalogProducts.length === 0 && (
                  <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                    Semua produk sudah ada di gudang. Buat produk baru di Katalog terlebih dahulu.
                  </small>
                )}
              </div>
            )}

            {product && (
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Produk</label>
                <input
                  type="text"
                  value={product.name}
                  disabled
                  style={{ background: 'var(--bg-secondary)', cursor: 'not-allowed' }}
                />
              </div>
            )}

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Zona Gudang *</label>
              <select
                name="zone_id"
                value={formData.zone_id}
                onChange={handleChange}
                required
              >
                <option value="">Pilih Zona</option>
                {zones.map(zone => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name} - {zone.location} ({zone.current_stock}/{zone.capacity} stok)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="0"
                step="1"
                required
                placeholder="0"
              />
              <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                Jumlah stok saat ini
              </small>
            </div>

            <div className="form-group">
              <label>Min Stock ({getUnit()}) *</label>
              <input
                type="number"
                name="min_stock"
                value={formData.min_stock}
                onChange={handleChange}
                min="0"
                step="1"
                required
                placeholder="10"
              />
              <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                Batas minimum untuk alert
              </small>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary">
              Batal
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || (!product && catalogProducts.length === 0)}
            >
              <Save size={16} />
              {loading ? 'Menyimpan...' : (product ? 'Update' : 'Tambah ke Gudang')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

WarehouseProductForm.propTypes = {
  product: PropTypes.object,
  defaultZoneId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
}
