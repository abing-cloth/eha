import { useState, useEffect } from 'react'
import { UserCircle, Plus, Search, Pencil, Trash2, ShoppingCart, DollarSign } from 'lucide-react'
import API from '../api'
import CustomerForm from './CustomerForm'

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const data = await API.getCustomers()
      setCustomers(data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch customers:', error)
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus customer ini?')) return

    try {
      await API.deleteCustomer(id)
      fetchCustomers()
    } catch (error) {
      console.error('Failed to delete customer:', error)
      alert('Gagal menghapus customer')
    }
  }

  const handleEdit = (customer) => {
    setEditingCustomer(customer)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingCustomer(null)
    fetchCustomers()
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <div className="loading">Loading customers...</div>
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <UserCircle size={32} />
            Customers
          </h1>
          <p className="page-subtitle">Kelola data pelanggan</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={20} />
          Tambah Customer
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Cari customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="stats-mini">
            <span><strong>{filteredCustomers.length}</strong> customer</span>
          </div>
        </div>

        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama Customer</th>
                <th>Kontak Person</th>
                <th>Telepon</th>
                <th>Email</th>
                <th>Alamat</th>
                <th>Penjualan</th>
                <th>Total Pembelian</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(customer => (
                <tr key={customer.id}>
                  <td className="font-semibold">{customer.name}</td>
                  <td>{customer.contact_person || '-'}</td>
                  <td>{customer.phone || '-'}</td>
                  <td>{customer.email || '-'}</td>
                  <td>{customer.address || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ShoppingCart size={16} color="var(--blue)" />
                      <span>{customer.sales_count || 0}x</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--green)' }}>
                      <DollarSign size={16} />
                      <span className="font-semibold">{formatCurrency(customer.total_purchases || 0)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon"
                        onClick={() => handleEdit(customer)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDelete(customer.id)}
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

          {filteredCustomers.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              {searchTerm ? 'Tidak ada customer yang sesuai dengan pencarian' : 'Belum ada customer'}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <CustomerForm
          customer={editingCustomer}
          onClose={handleFormClose}
        />
      )}
    </div>
  )
}
