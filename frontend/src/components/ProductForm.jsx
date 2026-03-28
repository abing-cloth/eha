import { X, Save } from 'lucide-react'
import { useState, useEffect } from 'react'
import API from '../api'
import PropTypes from 'prop-types'

function getCategoryInfo(categories, categoryId) {
  const cat = categories.find(c => String(c.id) === String(categoryId))
  const name = (cat?.name || '').toLowerCase()
  if (name.includes('extension')) return { unit: 'helai', defaultMin: 300 }
  if (name.includes('clip')) return { unit: 'pcs', defaultMin: 1 }
  return { unit: 'pcs', defaultMin: 10 }
}

export default function ProductForm({ product, categories, zones, onClose, onSave }) {
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    category_id: '',
    quantity: 0,
    min_stock: 300,
    zone_id: '',
    price: 0
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (product) {
      setFormData({
        sku: product.sku || '',
        name: product.name || '',
        description: product.description || '',
        category_id: product.category_id || '',
        quantity: product.quantity || 0,
        min_stock: product.min_stock || getCategoryInfo(categories, product.category_id).defaultMin,
        zone_id: product.zone_id || '',
        price: product.price || 0
      })
    }
  }, [product])

  const catInfo = getCategoryInfo(categories, formData.category_id)

  const handleCategoryChange = (e) => {
    const newCatId = e.target.value
    const info = getCategoryInfo(categories, newCatId)
    setFormData(prev => ({ ...prev, category_id: newCatId, min_stock: info.defaultMin }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let result
      if (product) {
        // Update existing product
        result = await API.updateProduct(product.id, formData)
      } else {
        // Create new product
        result = await API.createProduct(formData)
      }

      onSave(result)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }))
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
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
              <label>SKU *</label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                required
                disabled={product}
                placeholder="e.g., PROD-001"
              />
            </div>

            <div className="form-group">
              <label>Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g., Laptop Dell XPS 13"
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="Product description..."
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleCategoryChange}
                required
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Warehouse Zone *</label>
              <select
                name="zone_id"
                value={formData.zone_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Zone</option>
                {zones.map(zone => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name} ({zone.location})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity {catInfo.unit && <span style={{ color: 'var(--accent)', fontWeight: 600 }}>({catInfo.unit})</span>}</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Min Stock {catInfo.unit && <span style={{ color: 'var(--accent)', fontWeight: 600 }}>({catInfo.unit})</span>}</label>
              <input
                type="number"
                name="min_stock"
                value={formData.min_stock}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Price</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              <Save size={16} />
              {loading ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

ProductForm.propTypes = {
  product: PropTypes.object,
  categories: PropTypes.array.isRequired,
  zones: PropTypes.array.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
}
