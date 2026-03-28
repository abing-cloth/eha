import { useState, useEffect, useMemo } from 'react'
import { X, Save, CheckCircle, AlertTriangle, Package, ArrowRight } from 'lucide-react'
import API from '../api'
import PropTypes from 'prop-types'
import { SKU_FILTERS, SKU_FILTER_LABELS, EMPTY_FILTERS, matchesSkuFilters, hasActiveSkuFilters } from '../utils/skuFilter'

export default function StockOpnameCounter({ session, onClose }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [countedBy, setCountedBy] = useState('Admin')
  const [skuFilters, setSkuFilters] = useState(EMPTY_FILTERS)
  const [confirmStep, setConfirmStep] = useState(0) // 0=hidden, 1=step1, 2=step2
  const [autoReconcile, setAutoReconcile] = useState(true)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    fetchItems()
  }, [session.id])

  const fetchItems = async () => {
    try {
      const data = await API.getOpnameSessionDetails(session.id)
      setItems(data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch items:', error)
      setLoading(false)
    }
  }

  const handleCountChange = (itemId, actualQuantity) => {
    setItems(items.map(item => {
      if (item.id === itemId) {
        const variance = actualQuantity - item.expected_quantity
        return { ...item, actual_quantity: actualQuantity, variance }
      }
      return item
    }))
  }

  const handleSaveItem = async (item) => {
    try {
      await API.updateOpnameItem(item.id, {
        actual_quantity: item.actual_quantity,
        counted_by: countedBy,
        notes: item.notes || null
      })
      fetchItems()
    } catch (error) {
      alert('Gagal menyimpan hitungan')
    }
  }

  // Save all counted items at once
  const handleSaveAll = async () => {
    const toSave = filteredItems.filter(i => i.actual_quantity !== null && i.actual_quantity !== undefined)
    if (toSave.length === 0) return
    let saved = 0
    for (const item of toSave) {
      try {
        await API.updateOpnameItem(item.id, {
          actual_quantity: item.actual_quantity,
          counted_by: countedBy,
          notes: item.notes || null
        })
        saved++
      } catch (e) { /* skip */ }
    }
    fetchItems()
    alert(`${saved} item berhasil disimpan`)
  }

  const handleComplete = async () => {
    setCompleting(true)
    try {
      await API.completeOpnameSession(session.id, autoReconcile)
      setConfirmStep(0)
      onClose()
    } catch (error) {
      alert('Gagal menyelesaikan sesi: ' + error.message)
      setCompleting(false)
    }
  }

  const hasSkuFilter = hasActiveSkuFilters(skuFilters)
  const filteredItems = useMemo(() => {
    if (!hasSkuFilter) return items
    return items.filter(i => matchesSkuFilters(i.sku, skuFilters))
  }, [items, skuFilters, hasSkuFilter])

  const countedItems = items.filter(i => i.actual_quantity !== null).length
  const uncountedItems = items.length - countedItems
  const varianceItems = items.filter(i => i.actual_quantity !== null && i.variance !== 0).length
  const totalNewStock = items.filter(i => i.actual_quantity !== null).reduce((sum, i) => sum + i.actual_quantity, 0)

  if (loading) return <div className="modal-overlay"><div className="loading">Loading...</div></div>

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1200px', maxHeight: '90vh' }}>
        <div className="modal-header">
          <div>
            <h2>{session.session_name}</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Zona: {session.zone_name || 'Semua'} • Dihitung: {countedItems}/{items.length} • Varian: {varianceItems}
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '16px', padding: '0 24px 16px', alignItems: 'flex-end' }}>
          <div>
            <label style={{ fontSize: '14px', marginBottom: '4px', display: 'block' }}>Dihitung Oleh:</label>
            <input
              type="text"
              value={countedBy}
              onChange={(e) => setCountedBy(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', width: '200px' }}
            />
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleSaveAll}
            style={{ padding: '8px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Save size={14} />
            Simpan Semua
          </button>
        </div>

        {/* SKU Filters */}
        <div style={{ display: 'flex', gap: '8px', padding: '0 24px 8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {Object.entries(SKU_FILTERS).map(([key, options]) => (
            <select
              key={key}
              value={skuFilters[key]}
              onChange={(e) => setSkuFilters(prev => ({ ...prev, [key]: e.target.value }))}
              style={{
                padding: '6px 10px', borderRadius: '8px', fontSize: '12px',
                border: '1px solid', cursor: 'pointer',
                background: skuFilters[key] ? 'var(--accent)' : 'var(--bg-elevated)',
                color: skuFilters[key] ? 'white' : 'var(--text-primary)',
                borderColor: skuFilters[key] ? 'var(--accent)' : 'var(--border)',
                outline: 'none', minWidth: '100px',
              }}
            >
              <option value="" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                {SKU_FILTER_LABELS[key]}: Semua
              </option>
              {options.filter(o => o.value).map(o => (
                <option key={o.value} value={o.value} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                  {o.label}
                </option>
              ))}
            </select>
          ))}
          {hasSkuFilter && (
            <button
              type="button"
              onClick={() => setSkuFilters(EMPTY_FILTERS)}
              style={{
                padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 500,
                border: '1px solid var(--red)', background: 'transparent',
                color: 'var(--red)', cursor: 'pointer',
              }}
            >
              Reset
            </button>
          )}
        </div>

        {/* Active filter tags */}
        {hasSkuFilter && (
          <div style={{ display: 'flex', gap: '6px', padding: '0 24px 10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Filter:</span>
            {Object.entries(skuFilters).filter(([, v]) => v).map(([key, value]) => {
              const label = SKU_FILTERS[key]?.find(o => o.value === value)?.label ?? value
              return (
                <span key={key} style={{
                  display: 'inline-flex', alignItems: 'center', gap: '4px',
                  padding: '3px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 500,
                  background: 'var(--accent-dim)', color: 'var(--accent)',
                  border: '1px solid var(--accent)',
                }}>
                  {label}
                  <button
                    type="button"
                    onClick={() => setSkuFilters(prev => ({ ...prev, [key]: '' }))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', padding: 0, lineHeight: 1, fontSize: '13px' }}
                  >×</button>
                </span>
              )
            })}
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginLeft: '4px' }}>
              — {filteredItems.length} dari {items.length} item
            </span>
          </div>
        )}

        <div style={{ padding: '0 24px', maxHeight: '500px', overflowY: 'auto' }}>
          <table className="data-table">
            <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-primary)', zIndex: 10 }}>
              <tr>
                <th>Produk</th>
                <th>Zona</th>
                <th>Ekspektasi</th>
                <th>Aktual</th>
                <th>Selisih</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => (
                <tr key={item.id} style={{
                  background: item.variance !== 0 && item.actual_quantity !== null
                    ? 'var(--orange-dim)'
                    : undefined
                }}>
                  <td>{item.product_name}</td>
                  <td>{item.zone_name}</td>
                  <td className="font-semibold">{item.expected_quantity}</td>
                  <td>
                    <input
                      type="number"
                      value={item.actual_quantity ?? ''}
                      onChange={(e) => handleCountChange(item.id, parseInt(e.target.value) || 0)}
                      style={{
                        width: '80px',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        textAlign: 'center',
                        fontWeight: '600'
                      }}
                      min="0"
                    />
                  </td>
                  <td>
                    {item.actual_quantity !== null && (
                      <span style={{
                        fontWeight: '600',
                        color: item.variance === 0 ? 'var(--green)' : 'var(--red)'
                      }}>
                        {item.variance > 0 ? '+' : ''}{item.variance}
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-icon"
                      onClick={() => handleSaveItem(item)}
                      disabled={item.actual_quantity === null}
                      title="Simpan Hitungan"
                      style={{ color: 'var(--green)' }}
                    >
                      <Save size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Tutup
          </button>
          <button
            type="button"
            className="btn-primary btn-success"
            onClick={() => {
              if (countedItems === 0) {
                alert('Belum ada item yang dihitung. Input jumlah aktual dan klik Simpan terlebih dahulu.')
                return
              }
              setConfirmStep(1)
            }}
          >
            <CheckCircle size={18} />
            Selesaikan Sesi
          </button>
        </div>
      </div>

      {/* === STEP 1: Ringkasan === */}
      {confirmStep === 1 && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
        }} onClick={() => setConfirmStep(0)}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: 'var(--bg-card)', borderRadius: '16px', padding: '28px 32px',
            maxWidth: '480px', width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: 'rgba(79,143,238,0.15)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Package size={22} color="var(--accent)" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--text-primary)' }}>
                  Ringkasan Stock Opname
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Verifikasi sebelum menyelesaikan sesi
                </p>
              </div>
            </div>

            <div style={{
              background: 'var(--bg-elevated)', borderRadius: '10px', padding: '16px',
              marginBottom: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
            }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Item</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>{items.length}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sudah Dihitung</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--green)' }}>{countedItems}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Belum Dihitung</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: uncountedItems > 0 ? 'var(--orange)' : 'var(--green)' }}>{uncountedItems}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Stok Baru</div>
                <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--accent)' }}>{totalNewStock}</div>
              </div>
            </div>

            {uncountedItems > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
                background: 'rgba(255,165,0,0.1)', borderRadius: '8px', marginBottom: '16px',
                border: '1px solid rgba(255,165,0,0.2)',
              }}>
                <AlertTriangle size={16} color="var(--orange)" />
                <span style={{ fontSize: '13px', color: 'var(--orange)' }}>
                  {uncountedItems} item belum dihitung — stoknya tidak akan berubah
                </span>
              </div>
            )}

            {varianceItems > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
                background: 'rgba(79,143,238,0.1)', borderRadius: '8px', marginBottom: '16px',
                border: '1px solid rgba(79,143,238,0.2)',
              }}>
                <AlertTriangle size={16} color="var(--accent)" />
                <span style={{ fontSize: '13px', color: 'var(--accent)' }}>
                  {varianceItems} item memiliki selisih stok
                </span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-secondary" onClick={() => setConfirmStep(0)}
                style={{ padding: '10px 20px' }}>
                Kembali
              </button>
              <button type="button" className="btn-primary" onClick={() => setConfirmStep(2)}
                style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                Lanjutkan <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === STEP 2: Konfirmasi Final === */}
      {confirmStep === 2 && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10001,
        }} onClick={() => setConfirmStep(1)}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: 'var(--bg-card)', borderRadius: '16px', padding: '28px 32px',
            maxWidth: '480px', width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: 'rgba(91,173,122,0.15)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckCircle size={22} color="var(--green)" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--text-primary)' }}>
                  Konfirmasi Akhir
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Tindakan ini tidak dapat dibatalkan
                </p>
              </div>
            </div>

            <div style={{
              padding: '16px', borderRadius: '10px', marginBottom: '20px',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            }}>
              <label style={{
                display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer',
              }}>
                <input
                  type="checkbox"
                  checked={autoReconcile}
                  onChange={(e) => setAutoReconcile(e.target.checked)}
                  style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: 'var(--green)' }}
                />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Update stok gudang otomatis
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Stok produk di gudang akan diperbarui sesuai hasil hitungan aktual.
                    {countedItems > 0 && ` (${countedItems} produk, total ${totalNewStock} unit)`}
                  </div>
                </div>
              </label>
            </div>

            {!autoReconcile && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
                background: 'rgba(255,165,0,0.1)', borderRadius: '8px', marginBottom: '16px',
                border: '1px solid rgba(255,165,0,0.2)',
              }}>
                <AlertTriangle size={16} color="var(--orange)" />
                <span style={{ fontSize: '13px', color: 'var(--orange)' }}>
                  Stok gudang TIDAK akan berubah. Hanya data opname yang disimpan.
                </span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-secondary" onClick={() => setConfirmStep(1)}
                style={{ padding: '10px 20px' }}>
                Kembali
              </button>
              <button
                type="button"
                className="btn-primary btn-success"
                onClick={handleComplete}
                disabled={completing}
                style={{ padding: '10px 24px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                {completing ? 'Memproses...' : (
                  <>
                    <CheckCircle size={16} />
                    {autoReconcile ? 'Selesaikan & Update Gudang' : 'Selesaikan Tanpa Update'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

StockOpnameCounter.propTypes = {
  session: PropTypes.shape({ id: PropTypes.number.isRequired }).isRequired,
  onClose: PropTypes.func.isRequired,
}
