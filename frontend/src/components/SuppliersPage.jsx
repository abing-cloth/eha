import { useState, useEffect } from 'react'
import { Users, Plus, Search, Pencil, Trash2, Package } from 'lucide-react'
import API from '../api'
import SupplierForm from './SupplierForm'

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)

  useEffect(() => {
    fetchSuppliers()
  }, [])

  const fetchSuppliers = async () => {
    try {
      const data = await API.getSuppliers()
      setSuppliers(data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch suppliers:', error)
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus supplier ini?')) return

    try {
      await API.deleteSupplier(id)
      fetchSuppliers()
    } catch (error) {
      console.error('Failed to delete supplier:', error)
      alert('Gagal menghapus supplier')
    }
  }

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingSupplier(null)
    fetchSuppliers()
  }

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <div className="loading">Loading suppliers...</div>
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Users size={32} />
            Suppliers
          </h1>
          <p className="page-subtitle">Kelola data supplier/pemasok</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={20} />
          Tambah Supplier
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Cari supplier..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="stats-mini">
            <span><strong>{filteredSuppliers.length}</strong> supplier</span>
          </div>
        </div>

        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Supplier</th>
                <th>Kontak Person</th>
                <th>Telepon</th>
                <th>Email</th>
                <th>Alamat</th>
                <th>Produk</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map(supplier => (
                <tr key={supplier.id}>
                  <td className="font-semibold">{supplier.name}</td>
                  <td>{supplier.contact_person || '-'}</td>
                  <td>{supplier.phone || '-'}</td>
                  <td>{supplier.email || '-'}</td>
                  <td>{supplier.address || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Package size={16} color="var(--accent)" />
                      <span>{supplier.product_count || 0}</span>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon"
                        onClick={() => handleEdit(supplier)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDelete(supplier.id)}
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

          {filteredSuppliers.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              {searchTerm ? 'Tidak ada supplier yang sesuai dengan pencarian' : 'Belum ada supplier'}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <SupplierForm
          supplier={editingSupplier}
          onClose={handleFormClose}
        />
      )}
    </div>
  )
}
