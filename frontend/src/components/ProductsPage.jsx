import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Search, Package } from 'lucide-react'
import API from '../api'
import ProductForm from './ProductForm'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [productsData, categoriesData, zonesData] = await Promise.all([
        API.getAllProducts(),
        API.getCategories(),
        API.getZones()
      ])
      setProducts(productsData)
      setCategories(categoriesData)
      setZones(zonesData)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch data:', error)
      setLoading(false)
    }
  }

  const handleAddProduct = () => {
    setEditingProduct(null)
    setShowForm(true)
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  const handleDeleteProduct = async (product) => {
    if (!confirm(`Are you sure you want to delete ${product.name}?`)) return

    try {
      await API.deleteProduct(product.id)
      fetchData()
    } catch (error) {
      alert('Failed to delete product: ' + error.message)
    }
  }

  const handleSaveProduct = () => {
    fetchData()
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <div className="loading">Loading products...</div>
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Package size={28} />
            Products Management
          </h1>
          <p className="page-subtitle">Manage your warehouse inventory</p>
        </div>
        <button className="btn-primary" onClick={handleAddProduct}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="stats-mini">
            <div>Total: <strong>{products.length}</strong></div>
            <div>Low Stock: <strong>{products.filter(p => p.is_low_stock).length}</strong></div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Zone</th>
                <th>Stock</th>
                <th>Min Stock</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>
                    {searchTerm ? 'No products found' : 'No products yet. Add your first product!'}
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td className="td-product">{product.name}</td>
                    <td>{product.category_name || '-'}</td>
                    <td>{product.zone_name || '-'}</td>
                    <td className="td-qty">
                      <strong>{product.quantity}</strong> <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{(product.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}</span>
                    </td>
                    <td>{product.min_stock} <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{(product.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}</span></td>
                    <td className="font-semibold" style={{ color: 'var(--green)' }}>
                      {formatCurrency(product.price)}
                    </td>
                    <td>
                      {product.is_low_stock ? (
                        <span className="status-badge pending">Low Stock</span>
                      ) : (
                        <span className="status-badge received">In Stock</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon"
                          onClick={() => handleEditProduct(product)}
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          className="btn-icon btn-danger"
                          onClick={() => handleDeleteProduct(product)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <ProductForm
          product={editingProduct}
          categories={categories}
          zones={zones}
          onClose={() => setShowForm(false)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  )
}
