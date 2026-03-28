import { useState, useEffect } from 'react'
import { X, Plus, Trash2, PackagePlus, Hash } from 'lucide-react'
import API from '../api'
import ProductPicker from './ProductPicker'
import PropTypes from 'prop-types'

function generateNumber(prefix) {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const seq = String(Math.floor(Math.random() * 900) + 100)
  return `${prefix}-${y}${m}${d}-${seq}`
}

export default function ReceivingForm({ onClose, onSave, currentUser }) {
  const [products, setProducts] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [formData, setFormData] = useState({
    supplier_id: '',
    po_number: generateNumber('PO'),
    surat_jalan: generateNumber('SJ'),
    notes: '',
    received_by: currentUser?.full_name || 'Admin'
  })
  const [items, setItems] = useState([{ _key: crypto.randomUUID(), product_id: '', quantity: 1, unit_cost: '' }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [productsData, suppliersData] = await Promise.all([
        API.getAllProducts(),
        API.getSuppliers()
      ])
      setProducts(productsData)
      setSuppliers(suppliersData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.supplier_id) {
      setError('Supplier wajib dipilih')
      return
    }

    const validItems = items.filter(item => item.product_id && parseInt(item.quantity) > 0)
    if (validItems.length === 0) {
      setError('Tambahkan minimal 1 produk dengan qty > 0')
      return
    }

    setLoading(true)
    setError(null)
    try {
      await API.createReceiving({
        ...formData,
        supplier_id: parseInt(formData.supplier_id),
        items: validItems.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
          unit_cost: parseFloat(item.unit_cost) || 0
        }))
      })
      if (onSave) onSave()
      onClose()
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleProductSelect = (index, product) => {
    const newItems = [...items]
    newItems[index].product_id = product ? product.id : ''
    setItems(newItems)
  }

  const handleItemField = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }

  const addItem = () => setItems([...items, { _key: crypto.randomUUID(), product_id: '', quantity: 1, unit_cost: '' }])

  const removeItem = (index) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index))
  }

  const totalQty = items.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0)
  const validCount = items.filter(item => item.product_id && parseInt(item.quantity) > 0).length

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '820px', overflow: 'visible' }}>
        <div className="modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center' }}>
            <PackagePlus size={22} style={{ marginRight: '8px' }} />
            Penerimaan Stok Baru
          </h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="form" style={{ padding: '20px 24px' }}>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Row 1: Supplier + Diterima Oleh */}
          <div className="form-grid" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label>Supplier *</label>
              <select name="supplier_id" value={formData.supplier_id} onChange={handleChange} required>
                <option value="">-- Pilih Supplier --</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}{s.contact_person ? ` (${s.contact_person})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Diterima Oleh</label>
              <input type="text" name="received_by" value={formData.received_by} onChange={handleChange} placeholder="Nama penerima" />
            </div>
          </div>

          {/* Row 2: Auto-generated PO + SJ (readonly, shown as info) */}
          <div className="form-grid" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Hash size={12} /> No. PO
              </label>
              <input type="text" value={formData.po_number} readOnly
                style={{ opacity: 0.7, cursor: 'default' }} />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Hash size={12} /> No. Surat Jalan
              </label>
              <input type="text" value={formData.surat_jalan} readOnly
                style={{ opacity: 0.7, cursor: 'default' }} />
            </div>
          </div>

          {/* Row 3: Catatan */}
          <div style={{ marginBottom: '20px' }}>
            <div className="form-group">
              <label>Catatan (opsional)</label>
              <input type="text" name="notes" value={formData.notes} onChange={handleChange} placeholder="Catatan penerimaan..." />
            </div>
          </div>

          {/* Section: Item Penerimaan */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Item Penerimaan
              </label>
              <button type="button" className="btn-secondary" onClick={addItem} style={{ padding: '6px 12px', fontSize: '12px' }}>
                <Plus size={14} /> Tambah Item
              </button>
            </div>

            {/* Column Headers */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 100px 120px 36px', gap: '8px',
              padding: '0 12px', marginBottom: '6px',
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Produk</span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Qty</span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Harga Beli</span>
              <span></span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflow: 'visible' }}>
              {items.map((item, index) => (
                <div key={item._key} style={{
                  display: 'grid', gridTemplateColumns: '1fr 100px 120px 36px', gap: '10px', alignItems: 'center',
                  padding: '10px 12px', background: 'var(--bg-elevated)',
                  borderRadius: '8px', border: '1px solid var(--border)',
                  position: 'relative', zIndex: items.length - index,
                }}>
                  <div style={{ minWidth: 0, position: 'relative', zIndex: items.length - index }}>
                    <ProductPicker
                      products={products}
                      value={item.product_id}
                      onChange={(product) => handleProductSelect(index, product)}
                    />
                  </div>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemField(index, 'quantity', e.target.value)}
                    min="1" required
                    style={{ textAlign: 'center', height: '40px', boxSizing: 'border-box' }}
                  />
                  <input
                    type="number"
                    value={item.unit_cost}
                    onChange={(e) => handleItemField(index, 'unit_cost', e.target.value)}
                    min="0" placeholder="Rp"
                    style={{ textAlign: 'right', height: '40px', boxSizing: 'border-box' }}
                  />
                  <button type="button" className="btn-icon btn-danger" onClick={() => removeItem(index)}
                    disabled={items.length === 1} style={{ width: '36px', height: '40px', flexShrink: 0 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          {validCount > 0 && (
            <div style={{
              padding: '14px 18px', background: 'var(--green-dim, rgba(91, 173, 122, 0.1))', borderRadius: '10px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              border: '1px solid rgba(91, 173, 122, 0.2)',
            }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>Total Penerimaan</span>
              <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--green, #5BAD7A)' }}>
                {validCount} produk &middot; {totalQty} unit
              </span>
            </div>
          )}

          {/* Footer */}
          <div className="modal-footer" style={{ padding: '16px 0 0', marginTop: '16px' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Batal</button>
            <button type="submit" className="btn-primary btn-success" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Penerimaan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

ReceivingForm.propTypes = {
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func,
  currentUser: PropTypes.object,
}
