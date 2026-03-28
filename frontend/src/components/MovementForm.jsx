import { X, TrendingUp, TrendingDown } from 'lucide-react'
import { useState } from 'react'
import API from '../api'
import ProductPicker from './ProductPicker'
import PropTypes from 'prop-types'

export default function MovementForm({ products, onClose, onSave }) {
  const [formData, setFormData] = useState({
    product_id: '',
    type: 'inbound',
    quantity: 0,
    reference: '',
    notes: '',
    created_by: 'Admin'
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.product_id) {
      setError('Pilih produk terlebih dahulu')
      return
    }
    if (formData.type === 'outbound') {
      const product = products.find(p => p.id === Number.parseInt(formData.product_id, 10))
      if (product && formData.quantity > product.quantity) {
        setError(`Stok tidak cukup. Tersedia: ${product.quantity}`)
        return
      }
    }
    setLoading(true)
    setError('')

    try {
      const result = await API.createMovement(formData)
      onSave(result)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to create movement')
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

  const handleProductSelect = (product) => {
    setFormData(prev => ({
      ...prev,
      product_id: product ? product.id : ''
    }))
  }

  const selectedProduct = products.find(p => p.id === parseInt(formData.product_id))

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <h2>Record Stock Movement</h2>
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

          <div className="form-group">
            <label>Movement Type *</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="type"
                  value="inbound"
                  checked={formData.type === 'inbound'}
                  onChange={handleChange}
                />
                <TrendingUp size={16} />
                <span>Inbound (Receive)</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="type"
                  value="outbound"
                  checked={formData.type === 'outbound'}
                  onChange={handleChange}
                />
                <TrendingDown size={16} />
                <span>Outbound (Ship)</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Product *</label>
            <ProductPicker
              products={products}
              value={formData.product_id}
              onChange={handleProductSelect}
            />
          </div>

          <div className="form-group">
            <label>Quantity *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
              min="1"
              placeholder="Enter quantity"
            />
            {selectedProduct && formData.type === 'outbound' && (
              <small style={{ color: formData.quantity > selectedProduct.quantity ? 'var(--red)' : 'var(--text-secondary)', marginTop: 4, display: 'block' }}>
                Stok tersedia: {selectedProduct.quantity} unit
                {formData.quantity > selectedProduct.quantity && ' — melebihi stok!'}
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Reference Number</label>
            <input
              type="text"
              name="reference"
              value={formData.reference}
              onChange={handleChange}
              placeholder="e.g., PO-2024-001 or SO-2024-001"
            />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              placeholder="Additional notes..."
            />
          </div>

          <div className="form-group">
            <label>Created By</label>
            <input
              type="text"
              name="created_by"
              value={formData.created_by}
              onChange={handleChange}
              placeholder="Your name"
            />
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              className={`btn-primary ${formData.type === 'inbound' ? 'btn-success' : 'btn-warning'}`}
              disabled={loading}
            >
              {loading ? 'Processing...' : `Record ${formData.type === 'inbound' ? 'Inbound' : 'Outbound'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

MovementForm.propTypes = {
  products: PropTypes.array.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
}
