import { useState, useEffect } from 'react'
import { X, ClipboardCheck } from 'lucide-react'
import API from '../api'
import PropTypes from 'prop-types'

export default function StockOpnameForm({ onClose }) {
  const [zones, setZones] = useState([])
  const [formData, setFormData] = useState({
    session_name: '',
    zone_id: '',
    started_by: 'Admin',
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchZones()
  }, [])

  const fetchZones = async () => {
    try {
      const data = await API.getWarehouseZones()
      setZones(data)
    } catch (error) {
      console.error('Failed to fetch zones:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await API.createOpnameSession(formData)
      onClose()
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const value = e.target.name === 'zone_id' && e.target.value === ''
      ? null
      : e.target.value
    setFormData({ ...formData, [e.target.name]: value })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <ClipboardCheck size={24} style={{ marginRight: '8px' }} />
            Buat Sesi Stock Opname Baru
          </h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Nama Sesi *</label>
              <input
                type="text"
                name="session_name"
                value={formData.session_name}
                onChange={handleChange}
                required
                placeholder="Misal: Stock Opname Januari 2024"
              />
            </div>

            <div className="form-group">
              <label>Zona</label>
              <select
                name="zone_id"
                value={formData.zone_id}
                onChange={handleChange}
              >
                <option value="">Semua Zona</option>
                {zones.map(zone => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name} ({zone.current_stock} items)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Dimulai Oleh</label>
              <input
                type="text"
                name="started_by"
                value={formData.started_by}
                onChange={handleChange}
                placeholder="Nama petugas"
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Catatan</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Catatan tambahan (opsional)"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Membuat...' : 'Buat Sesi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

StockOpnameForm.propTypes = {
  onClose: PropTypes.func.isRequired,
}
