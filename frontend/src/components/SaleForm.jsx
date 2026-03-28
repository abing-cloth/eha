import { useState, useEffect, useRef } from 'react'
import { X, Plus, Trash2, ShoppingCart, UserPlus, User, Store } from 'lucide-react'
import API from '../api'
import { formatCurrency } from '../utils/formatting'
import ProductPicker from './ProductPicker'
import PropTypes from 'prop-types'

export default function SaleForm({ onClose }) {
  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState({
    customer_name: '',
    source: '',
    shop_name: '',
    tracking_number: '',
    notes: '',
    created_by: 'Admin'
  })
  const [items, setItems] = useState([{ _key: crypto.randomUUID(), product_id: '', quantity: 1, unit_price: 0 }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [customerQuery, setCustomerQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const suggestionsRef = useRef(null)
  const inputRef = useRef(null)
  const debounceRef = useRef(null)

  const [shopNames, setShopNames] = useState([])

  useEffect(() => {
    fetchProducts()
    const handleClickOutside = (e) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target) &&
          inputRef.current && !inputRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (formData.source && formData.source !== 'Walk-in') {
      API.getShopNames(formData.source).then(setShopNames).catch(() => setShopNames([]))
    } else {
      setShopNames([])
    }
  }, [formData.source])

  const fetchProducts = async () => {
    try {
      const data = await API.getAllProducts()
      setProducts(data)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }

  const searchCustomers = async (value) => {
    setSearchLoading(true)
    try {
      const results = await API.searchCustomers(value || '')
      setSuggestions(results)
      setShowSuggestions(true)
      if (value) {
        const exact = results.find(c => c.name.toLowerCase() === value.toLowerCase())
        if (exact) {
          setSelectedCustomer(exact)
          setFormData(prev => ({ ...prev, customer_name: exact.name }))
        }
      }
    } catch (err) { console.error('Search failed:', err) }
    finally { setSearchLoading(false) }
  }

  const handleCustomerSearch = (value) => {
    setCustomerQuery(value)
    setFormData(prev => ({ ...prev, customer_name: value }))
    setSelectedCustomer(null)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!value || value.length < 1) { setSuggestions([]); setShowSuggestions(false); return }
    debounceRef.current = setTimeout(() => searchCustomers(value), 300)
  }

  const handleCustomerFocus = () => {
    if (customerQuery.length > 0 && suggestions.length > 0) {
      setShowSuggestions(true)
    } else if (customerQuery.length === 0) {
      searchCustomers('')
    }
  }

  const selectCustomer = (customer) => {
    setCustomerQuery(customer.name)
    setFormData(prev => ({ ...prev, customer_name: customer.name }))
    setSelectedCustomer(customer)
    setShowSuggestions(false)
  }

  const isNewCustomer = customerQuery.length > 0 && !selectedCustomer && suggestions.length === 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (items.length === 0 || items.some(item => !item.product_id)) {
      setError('Tambahkan minimal 1 produk')
      return
    }
    if (!formData.customer_name.trim()) {
      setError('Nama pelanggan wajib diisi')
      return
    }
    for (const item of items) {
      if (!item.product_id) continue
      if (Number.parseFloat(item.unit_price) <= 0) {
        setError('Harga satuan harus lebih dari 0')
        return
      }
    }
    setLoading(true)
    setError(null)
    try {
      await API.createSale({
        ...formData,
        items: items.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
          unit_price: parseFloat(item.unit_price)
        }))
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan penjualan. Coba lagi.')
      setLoading(false)
      document.querySelector('.alert-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const getUnit = (product) => {
    if (!product) return ''
    const cat = (product.category_name || '').toLowerCase()
    if (cat.includes('extension')) return 'helai'
    if (cat.includes('clip')) return 'pcs'
    return 'pcs'
  }

  const handleProductSelect = (index, product) => {
    const newItems = [...items]
    if (product) {
      newItems[index].product_id = product.id
      newItems[index].unit_price = product.price
      newItems[index].unit = getUnit(product)
      newItems[index].product_name = product.name
    } else {
      newItems[index].product_id = ''
      newItems[index].unit_price = 0
      newItems[index].unit = ''
      newItems[index].product_name = ''
    }
    setItems(newItems)
  }

  const handleItemField = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }

  const addItem = () => setItems([...items, { _key: crypto.randomUUID(), product_id: '', quantity: 1, unit_price: 0 }])

  const removeItem = (index) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index))
  }

  const calculateTotal = () => items.reduce((sum, item) => sum + Math.round(item.quantity * item.unit_price), 0)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content sale-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <ShoppingCart size={20} />
            Buat Penjualan Baru
          </h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="sale-form">
          {error && <div className="alert alert-error">{error}</div>}

          {/* Pelanggan + Dibuat Oleh */}
          <div className="sale-form-grid">
            <div className="form-group" style={{ position: 'relative' }}>
              <label>Nama Pelanggan *</label>
              <input
                ref={inputRef}
                type="text"
                value={customerQuery}
                onChange={(e) => handleCustomerSearch(e.target.value)}
                onFocus={handleCustomerFocus}
                required
                placeholder="Ketik nama pelanggan..."
                autoComplete="off"
              />
              {showSuggestions && (
                <div ref={suggestionsRef} className="sale-suggestions">
                  {searchLoading ? (
                    <div className="sale-suggestion-empty">Mencari...</div>
                  ) : (
                    <>
                      {suggestions.map((c) => (
                        <div key={c.id} className="sale-suggestion-item" onClick={() => selectCustomer(c)}>
                          <User size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                          <div>
                            <div style={{ fontWeight: 500, fontSize: '13px' }}>{c.name}</div>
                            {c.phone && <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{c.phone}</div>}
                          </div>
                        </div>
                      ))}
                      {suggestions.length === 0 && customerQuery.length > 0 && (
                        <div className="sale-suggestion-empty" style={{ color: 'var(--green)' }}>
                          <UserPlus size={14} />
                          &quot;{customerQuery}&quot; akan disimpan sebagai pelanggan baru
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
              <small className="sale-customer-hint" style={{
                color: selectedCustomer ? 'var(--accent)' : isNewCustomer ? 'var(--green)' : 'var(--text-muted)',
              }}>
                {selectedCustomer ? (
                  <><User size={11} /> Pelanggan terdaftar{selectedCustomer.phone && ` — ${selectedCustomer.phone}`}</>
                ) : isNewCustomer ? (
                  <><UserPlus size={11} /> Pelanggan baru — otomatis tersimpan</>
                ) : 'Ketik untuk mencari atau tambah baru'}
              </small>
            </div>

            <div className="form-group">
              <label>Dibuat Oleh</label>
              <input type="text" name="created_by" value={formData.created_by} onChange={handleChange} placeholder="Nama kasir" />
            </div>
          </div>

          {/* Platform + Nama Toko */}
          <div className="sale-form-grid">
            <div className="form-group">
              <label>Platform *</label>
              <select name="source" value={formData.source} onChange={handleChange} required>
                <option value="">Pilih Platform</option>
                <option value="TikTok">TikTok Shop</option>
                <option value="Shopee">Shopee</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Walk-in">Walk-in (Langsung)</option>
                <option value="Other">Lainnya</option>
              </select>
            </div>

            <div className="form-group">
              <label><Store size={12} /> Nama Toko</label>
              <input
                type="text"
                name="shop_name"
                value={formData.shop_name}
                onChange={handleChange}
                list="shop-name-list"
                placeholder={formData.source ? `Akun ${formData.source}` : 'Pilih platform dulu'}
                disabled={!formData.source || formData.source === 'Walk-in'}
                autoComplete="off"
              />
              <datalist id="shop-name-list">
                {shopNames.map((name, i) => <option key={i} value={name} />)}
              </datalist>
            </div>
          </div>

          {/* Resi + Catatan */}
          <div className="sale-form-grid">
            <div className="form-group">
              <label>No. Resi</label>
              <input type="text" name="tracking_number" value={formData.tracking_number} onChange={handleChange} placeholder="Opsional" />
            </div>
            <div className="form-group">
              <label>Catatan</label>
              <input type="text" name="notes" value={formData.notes} onChange={handleChange} placeholder="Opsional" />
            </div>
          </div>

          {/* Item Penjualan */}
          <div className="sale-items-section">
            <div className="sale-items-header">
              <label>Item Penjualan</label>
              <button type="button" className="btn-secondary sale-add-btn" onClick={addItem}>
                <Plus size={14} /> Tambah
              </button>
            </div>

            <div className="sale-items-list">
              {items.map((item, index) => (
                <div key={item._key} className="sale-item-card">
                  <div className="sale-item-product">
                    <label>Produk</label>
                    <ProductPicker
                      products={products}
                      value={item.product_id}
                      onChange={(product) => handleProductSelect(index, product)}
                    />
                  </div>

                  <div className="sale-item-fields">
                    <div className="form-group">
                      <label>Qty {item.unit && <span style={{ color: 'var(--accent)' }}>({item.unit})</span>}</label>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemField(index, 'quantity', e.target.value)}
                        min="1" required
                      />
                    </div>
                    <div className="form-group">
                      <label>Harga/{item.unit || 'Satuan'}</label>
                      <input
                        type="number"
                        value={item.unit_price}
                        onChange={(e) => handleItemField(index, 'unit_price', e.target.value)}
                        min="0" required
                      />
                    </div>
                    <button type="button" className="btn-icon btn-danger sale-item-delete" onClick={() => removeItem(index)} disabled={items.length === 1}>
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {item.product_id && item.quantity > 0 && item.unit_price > 0 && (
                    <div className="sale-item-subtotal">
                      {item.quantity} {item.unit || 'pcs'} × {formatCurrency(item.unit_price)} = <strong>{formatCurrency(Math.round(item.quantity * item.unit_price))}</strong>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="sale-total">
            <span>Total Penjualan</span>
            <span className="sale-total-value">{formatCurrency(calculateTotal())}</span>
          </div>

          {/* Footer */}
          <div className="sale-form-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Batal</button>
            <button type="submit" className="btn-primary btn-success" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Penjualan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

SaleForm.propTypes = {
  onClose: PropTypes.func.isRequired,
}
