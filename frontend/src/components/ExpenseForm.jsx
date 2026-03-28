import { useState, useEffect } from 'react'
import { X, Save } from 'lucide-react'
import API from '../api'
import PropTypes from 'prop-types'

export default function ExpenseForm({ expense, onClose, onSaved }) {
  const isEdit = !!expense
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    category_id: expense?.category_id || '',
    amount: expense?.amount || '',
    expense_date: expense?.expense_date?.split('T')[0] || new Date().toISOString().split('T')[0],
    description: expense?.description || '',
    reference: expense?.reference || '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    API.getExpenseCategories().then(setCategories).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.category_id || !form.amount) {
      setError('Kategori dan jumlah wajib diisi')
      return
    }
    if (parseFloat(form.amount) <= 0) {
      setError('Jumlah harus lebih dari 0')
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await API.updateExpense(expense.id, form)
      } else {
        await API.createExpense(form)
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}</h2>
          <button className="close-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Kategori *</label>
              <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                <option value="">Pilih kategori...</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Jumlah (Rp) *</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div className="form-group">
                <label>Tanggal</label>
                <input
                  type="date"
                  value={form.expense_date}
                  onChange={e => setForm(f => ({ ...f, expense_date: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Keterangan</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Deskripsi pengeluaran..."
                rows={2}
              />
            </div>

            <div className="form-group">
              <label>Referensi / No. Bukti</label>
              <input
                type="text"
                value={form.reference}
                onChange={e => setForm(f => ({ ...f, reference: e.target.value }))}
                placeholder="Contoh: INV-001, Kwitansi #123"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Batal</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

ExpenseForm.propTypes = {
  expense: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func,
}
