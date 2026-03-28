import { useEffect, useState, useRef } from 'react'
import { X } from 'lucide-react'
import API from '../api'
import { formatCurrency } from '../utils/formatting'
import PropTypes from 'prop-types'
import jsPDF from 'jspdf'

export default function Invoice({ saleId, onClose }) {
  const [sale, setSale] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSaleDetails()
  }, [saleId])

  const fetchSaleDetails = async () => {
    try {
      const data = await API.getSale(saleId)
      setSale(data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch sale details:', error)
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleWhatsApp = () => {
    if (!sale) return

    const invNo = sale.id.toString().padStart(6, '0')
    const totalItems = (sale.items || []).reduce((s, i) => s + i.quantity, 0)

    const items = (sale.items || []).map((item, i) => {
      const no = `${i + 1}`.padStart(2, ' ')
      const unit = (item.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'
      return [
        `│ ${no}. ${item.product_name}`,
        `│     ${item.quantity} ${unit}  ×  ${formatCurrency(item.unit_price)}`,
        `│     ➜  *${formatCurrency(item.subtotal)}*`,
      ].join('\n')
    }).join('\n│\n')

    const text = [
      `┌─────────────────────────┐`,
      `│  🧾  *INVOICE*  #${invNo}       │`,
      `└─────────────────────────┘`,
      ``,
      `┌ 📋 *INFO TRANSAKSI*`,
      `│`,
      `│ 📅  ${formatDate(sale.sale_date)}`,
      sale.source ? `│ 🏪  ${sale.source}${sale.shop_name ? ` • ${sale.shop_name}` : ''}` : null,
      `│ 👤  *${sale.customer_name || 'Walk-in Customer'}*`,
      sale.tracking_number ? `│ 📦  Resi: \`${sale.tracking_number}\`` : null,
      `│`,
      `├─────────────────────────`,
      `│ 🛒 *DAFTAR PRODUK* (${totalItems} item)`,
      `│`,
      items,
      `│`,
      `├─────────────────────────`,
      `│`,
      `│  💰 *TOTAL BAYAR*`,
      `│  ▶  *${formatCurrency(sale.total_amount)}*`,
      `│`,
      sale.notes ? `├─────────────────────────\n│ 📝 *Catatan:*\n│ _${sale.notes}_\n│` : null,
      `└─────────────────────────`,
      ``,
      `✨ _Terima kasih atas pembelian Anda!_`,
      `🙏 _EHA Store_ `,
    ].filter(Boolean).join('\n')

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }

  const generatePDF = (forShare = false) => {
    if (!sale) return

    const doc = new jsPDF('p', 'mm', 'a4')
    const w = 210
    const margin = 15
    const cw = w - margin * 2
    let y = 15

    // Colors
    const purple = [102, 126, 234]
    const darkPurple = [76, 81, 191]
    const dark = [26, 32, 44]
    const gray = [113, 128, 150]
    const lightBg = [248, 249, 250]
    const green = [72, 187, 120]
    const orange = [237, 137, 54]

    const invNo = sale.id.toString().padStart(6, '0')
    const dateStr = new Date(sale.sale_date).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })

    // ── Header gradient bar ──
    doc.setFillColor(...purple)
    doc.roundedRect(margin, y, cw, 28, 3, 3, 'F')
    // Accent strip
    doc.setFillColor(...darkPurple)
    doc.roundedRect(margin, y, 6, 28, 3, 0, 'F')
    doc.rect(margin + 3, y, 3, 28, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('EHA Store', margin + 12, y + 12)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text([sale.source, sale.shop_name].filter(Boolean).join(' - ') || 'Hair Extension & Clip', margin + 12, y + 19)

    // Invoice number box
    doc.setFillColor(255, 255, 255, 50)
    doc.roundedRect(w - margin - 50, y + 4, 46, 20, 2, 2, 'F')
    doc.setFontSize(8)
    doc.setTextColor(255, 255, 255)
    doc.text('INVOICE', w - margin - 27, y + 11, { align: 'center' })
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(`#${invNo}`, w - margin - 27, y + 20, { align: 'center' })

    y += 36

    // ── Info section ──
    doc.setFillColor(...lightBg)
    doc.roundedRect(margin, y, cw, 32, 2, 2, 'F')
    doc.setDrawColor(233, 236, 239)
    doc.roundedRect(margin, y, cw, 32, 2, 2, 'S')

    // Left - Customer
    doc.setFontSize(8)
    doc.setTextColor(...purple)
    doc.setFont('helvetica', 'bold')
    doc.text('PELANGGAN', margin + 6, y + 8)
    doc.setFontSize(12)
    doc.setTextColor(...dark)
    doc.text(sale.customer_name || 'Walk-in Customer', margin + 6, y + 16)
    if (sale.tracking_number) {
      doc.setFontSize(9)
      doc.setTextColor(...gray)
      doc.text(`Resi: ${sale.tracking_number}`, margin + 6, y + 23)
    }

    // Right - Date & Platform
    doc.setFontSize(8)
    doc.setTextColor(...purple)
    doc.setFont('helvetica', 'bold')
    doc.text('TANGGAL', w - margin - 6, y + 8, { align: 'right' })
    doc.setFontSize(10)
    doc.setTextColor(...dark)
    doc.setFont('helvetica', 'normal')
    doc.text(dateStr, w - margin - 6, y + 16, { align: 'right' })
    if (sale.source) {
      doc.setFontSize(9)
      doc.setTextColor(...gray)
      doc.text(sale.source, w - margin - 6, y + 23, { align: 'right' })
    }

    // Status badge
    const isCompleted = sale.status === 'completed'
    const statusColor = isCompleted ? green : orange
    const statusText = isCompleted ? 'Selesai' : 'Pending'
    doc.setFillColor(...statusColor)
    const statusW = doc.getTextWidth(statusText) + 10
    doc.roundedRect(w - margin - 6 - statusW, y + 25, statusW, 5.5, 1.5, 1.5, 'F')
    doc.setFontSize(7)
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.text(statusText, w - margin - 6 - statusW / 2, y + 29, { align: 'center' })

    y += 40

    // ── Table header ──
    doc.setFillColor(...purple)
    doc.roundedRect(margin, y, cw, 9, 2, 0, 'F')
    doc.rect(margin, y + 2, cw, 7, 'F')

    doc.setFontSize(8)
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.text('PRODUK', margin + 5, y + 6)
    doc.text('QTY', margin + cw * 0.55, y + 6)
    doc.text('HARGA', margin + cw * 0.68, y + 6)
    doc.text('SUBTOTAL', w - margin - 5, y + 6, { align: 'right' })

    y += 11

    // ── Table rows ──
    const items = sale.items || []
    items.forEach((item, i) => {
      if (y > 260) {
        doc.addPage()
        y = 20
      }

      const rowBg = i % 2 === 0 ? [255, 255, 255] : lightBg
      doc.setFillColor(...rowBg)
      doc.rect(margin, y, cw, 10, 'F')

      doc.setFontSize(9)
      doc.setTextColor(...dark)
      doc.setFont('helvetica', 'normal')

      // Product name (truncate if too long)
      let name = item.product_name
      if (doc.getTextWidth(name) > cw * 0.5) {
        while (doc.getTextWidth(name + '...') > cw * 0.5 && name.length > 0) {
          name = name.slice(0, -1)
        }
        name += '...'
      }
      doc.text(name, margin + 5, y + 7)

      const unit = (item.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(...purple)
      doc.text(`${item.quantity} ${unit}`, margin + cw * 0.55, y + 7)

      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...gray)
      doc.text(formatCurrency(item.unit_price), margin + cw * 0.68, y + 7)

      doc.setFont('helvetica', 'bold')
      doc.setTextColor(...dark)
      doc.text(formatCurrency(item.subtotal), w - margin - 5, y + 7, { align: 'right' })

      // Separator line
      doc.setDrawColor(240, 240, 240)
      doc.line(margin, y + 10, w - margin, y + 10)

      y += 10
    })

    y += 4

    // ── Total section ──
    const totalBoxW = 80
    const totalX = w - margin - totalBoxW

    // Subtotal
    doc.setFillColor(...lightBg)
    doc.roundedRect(totalX, y, totalBoxW, 8, 1, 1, 'F')
    doc.setFontSize(9)
    doc.setTextColor(...gray)
    doc.setFont('helvetica', 'normal')
    doc.text('Subtotal', totalX + 5, y + 5.5)
    doc.setTextColor(...dark)
    doc.text(formatCurrency(sale.total_amount), w - margin - 5, y + 5.5, { align: 'right' })
    y += 10

    // Tax
    doc.setFillColor(...lightBg)
    doc.roundedRect(totalX, y, totalBoxW, 8, 1, 1, 'F')
    doc.setTextColor(...gray)
    doc.text('Pajak (0%)', totalX + 5, y + 5.5)
    doc.setTextColor(...dark)
    doc.text('Rp 0', w - margin - 5, y + 5.5, { align: 'right' })
    y += 10

    // Total box
    doc.setFillColor(...purple)
    doc.roundedRect(totalX, y, totalBoxW, 14, 2, 2, 'F')
    doc.setFontSize(8)
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'normal')
    doc.text('TOTAL PEMBAYARAN', totalX + 5, y + 5)
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text(formatCurrency(sale.total_amount), w - margin - 5, y + 11.5, { align: 'right' })
    y += 20

    // ── Notes ──
    if (sale.notes) {
      doc.setFillColor(255, 248, 225)
      doc.setDrawColor(255, 224, 130)
      doc.roundedRect(margin, y, cw, 14, 2, 2, 'FD')
      doc.setFontSize(7)
      doc.setTextColor(...orange)
      doc.setFont('helvetica', 'bold')
      doc.text('CATATAN', margin + 5, y + 5)
      doc.setFontSize(9)
      doc.setTextColor(93, 64, 55)
      doc.setFont('helvetica', 'italic')
      doc.text(sale.notes, margin + 5, y + 11)
      y += 18
    }

    // ── Footer ──
    y = Math.max(y + 10, 250)
    doc.setDrawColor(233, 236, 239)
    doc.line(margin, y, w - margin, y)
    y += 8

    doc.setFontSize(11)
    doc.setTextColor(...purple)
    doc.setFont('helvetica', 'bold')
    doc.text('Terima Kasih Atas Pembelian Anda!', w / 2, y, { align: 'center' })
    y += 7
    doc.setFontSize(8)
    doc.setTextColor(...gray)
    doc.setFont('helvetica', 'normal')
    doc.text(`EHA Store${sale.shop_name ? ' - ' + sale.shop_name : ''} • Dibuat oleh: ${sale.created_by || '-'}`, w / 2, y, { align: 'center' })

    const fileName = `Invoice-${invNo}.pdf`

    if (forShare) {
      const blob = doc.output('blob')
      const file = new File([blob], fileName, { type: 'application/pdf' })

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          files: [file],
          title: `Invoice #${invNo}`,
          text: `Invoice #${invNo} - ${sale.customer_name || 'Customer'} - ${formatCurrency(sale.total_amount)}`,
        })
      } else {
        // Fallback: download PDF then open WA
        doc.save(fileName)
        setTimeout(() => {
          const shortText = [
            `📄 *Invoice #${invNo}*`,
            `👤 ${sale.customer_name || 'Customer'}`,
            `💰 *${formatCurrency(sale.total_amount)}*`,
            ``,
            `📎 _PDF terlampir (sudah didownload)_`,
          ].join('\n')
          window.open(`https://wa.me/?text=${encodeURIComponent(shortText)}`, '_blank')
        }, 500)
      }
    } else {
      doc.save(fileName)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="loading">Loading invoice...</div>
      </div>
    )
  }

  if (!sale) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content">
          <p>Invoice not found</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Modal Overlay - Hide when printing */}
      <div className="modal-overlay no-print" onClick={onClose}>
        <div
          className="modal-content invoice-modal"
          onClick={(e) => e.stopPropagation()}
          style={{ maxWidth: '900px', padding: 0, width: '100%' }}
        >
          {/* Modal Header with Close Button */}
          <div className="modal-header no-print" style={{ padding: '12px 16px', flexWrap: 'wrap', gap: '8px' }}>
            <h2 style={{ fontSize: '16px' }}>Invoice #{sale.id}</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button onClick={handleWhatsApp} style={{
                background: '#25D366', color: 'white', border: 'none', borderRadius: '8px',
                padding: '8px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
              }}>
                WA Text
              </button>
              <button onClick={() => generatePDF(true)} style={{
                background: 'linear-gradient(135deg, #25D366, #128C7E)', color: 'white', border: 'none', borderRadius: '8px',
                padding: '8px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
              }}>
                WA PDF
              </button>
              <button onClick={() => generatePDF(false)} style={{
                background: 'linear-gradient(135deg, #e53e3e, #c53030)', color: 'white', border: 'none', borderRadius: '8px',
                padding: '8px 14px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
              }}>
                Download PDF
              </button>
              <button className="btn-primary" onClick={handlePrint}>
                Print
              </button>
              <button className="close-btn" onClick={onClose}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Invoice Content - Printable */}
          <div className="invoice-container" style={{
            padding: 'clamp(16px, 5vw, 50px)',
            background: 'white',
            maxWidth: '210mm',
            margin: '0 auto',
            boxShadow: '0 0 20px rgba(0,0,0,0.1)'
          }}>
            {/* Company Header */}
            <div className="inv-header" style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '30px',
              borderRadius: '12px 12px 0 0',
              marginBottom: '40px',
              color: 'white'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h1 style={{ fontSize: 'clamp(20px, 5vw, 36px)', fontWeight: '700', margin: 0, letterSpacing: '-0.5px' }}>
                    EHA Store
                  </h1>
                  <p style={{ margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
                    {[sale.source, sale.shop_name].filter(Boolean).join(' • ') || 'Hair Extension & Clip'}
                  </p>
                </div>
                <div style={{
                  background: 'rgba(255,255,255,0.2)',
                  padding: '16px 24px',
                  borderRadius: '8px',
                  backdropFilter: 'blur(10px)',
                  textAlign: 'right'
                }} className="inv-number-box">
                  <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>INVOICE</div>
                  <div style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '1px' }}>
                    #{sale.id.toString().padStart(6, '0')}
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Details Grid */}
            <div className="inv-details" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 'clamp(12px, 3vw, 30px)',
              marginBottom: 'clamp(20px, 4vw, 40px)',
              padding: 'clamp(14px, 3vw, 30px)',
              background: '#f8f9fa',
              borderRadius: '12px',
              border: '1px solid #e9ecef'
            }}>
              {/* Customer Information */}
              <div className="inv-card" style={{
                padding: '20px',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid #e9ecef'
              }}>
                <h3 style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#667eea',
                  marginBottom: '16px',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  borderBottom: '2px solid #667eea',
                  paddingBottom: '8px'
                }}>
                  📋 Pelanggan
                </h3>
                <div style={{ fontSize: '15px', lineHeight: '1.9', color: '#2d3748' }}>
                  <div className="inv-customer-name" style={{ fontWeight: '700', fontSize: '17px', marginBottom: '8px', color: '#1a202c' }}>
                    {sale.customer_name || 'Walk-in Customer'}
                  </div>
                  {sale.phone && <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ opacity: 0.7 }}>📞</span> {sale.phone}
                  </div>}
                  {sale.email && <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ opacity: 0.7 }}>✉️</span> {sale.email}
                  </div>}
                  {sale.address && <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <span style={{ opacity: 0.7 }}>📍</span>
                    <span style={{ color: '#718096' }}>{sale.address}</span>
                  </div>}
                </div>
              </div>

              {/* Invoice Metadata */}
              <div className="inv-card" style={{
                padding: '20px',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid #e9ecef'
              }}>
                <h3 style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#667eea',
                  marginBottom: '16px',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  borderBottom: '2px solid #667eea',
                  paddingBottom: '8px'
                }}>
                  📄 Detail Invoice
                </h3>
                <div style={{ fontSize: '14px', lineHeight: '2.2', color: '#2d3748' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span style={{ color: '#718096', fontWeight: '500' }}>Tanggal:</span>
                    <span style={{ fontWeight: '600', color: '#1a202c' }}>{formatDate(sale.sale_date)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span style={{ color: '#718096', fontWeight: '500' }}>Platform:</span>
                    <span style={{
                      fontWeight: '600',
                      color: '#667eea',
                      background: '#f0f4ff',
                      padding: '4px 12px',
                      borderRadius: '6px',
                      fontSize: '13px'
                    }}>
                      {sale.source || '-'}
                    </span>
                  </div>
                  {sale.tracking_number && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                      <span style={{ color: '#718096', fontWeight: '500' }}>No. Resi:</span>
                      <code style={{
                        fontWeight: '600',
                        background: '#fff5e6',
                        color: '#dd6b20',
                        padding: '4px 12px',
                        borderRadius: '6px',
                        fontFamily: 'Monaco, Courier, monospace',
                        fontSize: '13px',
                        border: '1px solid #ffd699'
                      }}>
                        {sale.tracking_number}
                      </code>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span style={{ color: '#718096', fontWeight: '500' }}>Status:</span>
                    <span style={{
                      fontWeight: '600',
                      padding: '4px 12px',
                      borderRadius: '6px',
                      fontSize: '13px',
                      background: sale.status === 'completed' ? '#d4edda' : '#fff3cd',
                      color: sale.status === 'completed' ? '#155724' : '#856404',
                      border: sale.status === 'completed' ? '1px solid #c3e6cb' : '1px solid #ffeaa7',
                      textTransform: 'capitalize'
                    }}>
                      {sale.status === 'completed' ? '✓ Selesai' : '⏳ Pending'}
                    </span>
                  </div>
                  {sale.created_by && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                      <span style={{ color: '#718096', fontWeight: '500' }}>Dibuat Oleh:</span>
                      <span style={{ fontWeight: '600', color: '#1a202c' }}>{sale.created_by}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="inv-products" style={{ marginBottom: 'clamp(20px, 4vw, 40px)', overflowX: 'auto' }}>
              <h3 style={{
                fontSize: '12px',
                fontWeight: '700',
                color: '#667eea',
                marginBottom: '16px',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                🛒 Daftar Produk
              </h3>
              <table style={{
                width: '100%',
                borderCollapse: 'separate',
                borderSpacing: 0,
                border: '1px solid #e9ecef',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <thead>
                  <tr style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white'
                  }}>
                    <th style={{
                      padding: '16px 20px',
                      textAlign: 'left',
                      fontSize: '13px',
                      fontWeight: '700',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase'
                    }}>
                      Produk
                    </th>
                    <th style={{
                      padding: '16px 20px',
                      textAlign: 'center',
                      fontSize: '13px',
                      fontWeight: '700',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      width: '100px'
                    }}>
                      Qty
                    </th>
                    <th style={{
                      padding: '16px 20px',
                      textAlign: 'right',
                      fontSize: '13px',
                      fontWeight: '700',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      width: '150px'
                    }}>
                      Harga Satuan
                    </th>
                    <th style={{
                      padding: '16px 20px',
                      textAlign: 'right',
                      fontSize: '13px',
                      fontWeight: '700',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      width: '170px'
                    }}>
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sale.items && sale.items.map((item, index) => (
                    <tr key={index} style={{
                      background: index % 2 === 0 ? 'white' : '#f8f9fa',
                      transition: 'all 0.2s',
                      borderTop: '1px solid #e9ecef'
                    }}>
                      <td style={{ padding: '20px', color: '#2d3748' }}>
                        <div className="inv-product-name" style={{ fontWeight: '600', fontSize: '15px', marginBottom: '6px', color: '#1a202c' }}>
                          {item.product_name}
                        </div>
                      </td>
                      <td style={{
                        padding: '20px',
                        textAlign: 'center',
                        fontWeight: '700',
                        fontSize: '16px',
                        color: '#667eea'
                      }}>
                        <div className="inv-qty-badge" style={{
                          background: '#f0f4ff',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          display: 'inline-block',
                          border: '1px solid #d6e0ff'
                        }}>
                          {item.quantity} {(item.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}
                        </div>
                      </td>
                      <td style={{
                        padding: '20px',
                        textAlign: 'right',
                        fontSize: '15px',
                        color: '#4a5568',
                        fontWeight: '500'
                      }}>
                        {formatCurrency(item.unit_price)}/{(item.category_name || '').toLowerCase().includes('extension') ? 'helai' : 'pcs'}
                      </td>
                      <td style={{
                        padding: '20px',
                        textAlign: 'right',
                        fontWeight: '700',
                        fontSize: '16px',
                        color: '#1a202c'
                      }}>
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Section */}
            <div className="inv-total-section" style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginBottom: '40px'
            }}>
              <div className="inv-total-box" style={{ width: 'min(400px, 100%)' }}>
                {/* Subtotal and calculations */}
                <div style={{
                  padding: '20px',
                  background: '#f8f9fa',
                  borderRadius: '12px 12px 0 0',
                  border: '1px solid #e9ecef',
                  borderBottom: 'none'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    color: '#4a5568',
                    fontSize: '15px'
                  }}>
                    <span style={{ fontWeight: '500' }}>Subtotal:</span>
                    <span style={{ fontWeight: '600' }}>{formatCurrency(sale.total_amount)}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    color: '#4a5568',
                    fontSize: '15px'
                  }}>
                    <span style={{ fontWeight: '500' }}>Pajak (0%):</span>
                    <span style={{ fontWeight: '600' }}>Rp 0</span>
                  </div>
                </div>

                {/* Total */}
                <div className="inv-grand-total" style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  padding: '24px',
                  borderRadius: '0 0 12px 12px',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                  border: '1px solid #667eea'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: 'white'
                  }}>
                    <div>
                      <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '4px', letterSpacing: '1px' }}>
                        TOTAL PEMBAYARAN
                      </div>
                      <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px' }}>
                        {formatCurrency(sale.total_amount)}
                      </div>
                    </div>
                    <div className="inv-emoji" style={{
                      background: 'rgba(255,255,255,0.2)',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      backdropFilter: 'blur(10px)',
                      fontSize: '32px'
                    }}>
                      💰
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {sale.notes && (
              <div className="inv-notes" style={{
                padding: '20px 24px',
                background: '#fff8e1',
                borderRadius: '12px',
                marginBottom: '40px',
                border: '1px solid #ffe082',
                borderLeft: '4px solid #ffa726'
              }}>
                <h4 style={{
                  fontSize: '13px',
                  fontWeight: '700',
                  marginBottom: '12px',
                  color: '#e65100',
                  letterSpacing: '0.5px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  📝 CATATAN KHUSUS
                </h4>
                <p style={{
                  margin: 0,
                  color: '#5d4037',
                  fontSize: '14px',
                  lineHeight: '1.7',
                  fontStyle: 'italic'
                }}>
                  {sale.notes}
                </p>
              </div>
            )}

            {/* Footer */}
            <div className="inv-footer" style={{
              marginTop: '50px',
              paddingTop: '30px',
              borderTop: '2px solid #e9ecef',
              textAlign: 'center'
            }}>
              <div className="inv-thankyou" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontSize: '20px',
                fontWeight: '700',
                marginBottom: '16px',
                letterSpacing: '-0.5px'
              }}>
                Terima Kasih Atas Pembelian Anda!
              </div>
              <div style={{
                color: '#718096',
                fontSize: '13px',
                lineHeight: '1.8'
              }}>
                <p style={{ margin: '8px 0' }}>
                  Invoice ini diterbitkan oleh <strong style={{ color: '#667eea' }}>EHA Store</strong>{sale.shop_name && <> • {sale.shop_name}</>}
                </p>
                <p style={{ margin: '8px 0' }}>
                  Dibuat oleh: <strong style={{ color: '#667eea' }}>{sale.created_by}</strong> •
                  Tanggal: <strong style={{ color: '#667eea' }}>{formatDate(sale.created_at)}</strong>
                </p>
                <div className="inv-contact-box" style={{
                  marginTop: '20px',
                  padding: '16px',
                  background: '#f7fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  display: 'inline-block'
                }}>
                  <p style={{ margin: 0, fontSize: '12px', color: '#4a5568' }}>
                    Untuk pertanyaan atau bantuan, hubungi customer service kami
                  </p>
                  <p style={{ margin: '8px 0 0 0', fontSize: '14px', fontWeight: '600', color: '#667eea' }}>
                    📧 support@navexa.com • 📱 +62 812-3456-7890
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles - A6 with colors */}
      <style>{`
        @media print {
          /* Force colors to print */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          /* A6 page */
          @page {
            margin: 4mm;
            size: 105mm 148mm;
          }

          /* Hide everything except invoice */
          body * { visibility: hidden; }
          .invoice-container, .invoice-container * { visibility: visible; }

          .invoice-container {
            position: absolute;
            left: 0; top: 0;
            width: 105mm;
            padding: 6mm !important;
            box-shadow: none !important;
            max-width: 105mm !important;
          }

          .no-print { display: none !important; }

          /* Scale everything down for A6 */
          .inv-header {
            padding: 10px 14px !important;
            margin-bottom: 10px !important;
            border-radius: 6px 6px 0 0 !important;
          }
          .inv-header h1 { font-size: 14px !important; }
          .inv-header p { font-size: 8px !important; margin-top: 2px !important; }
          .inv-header .inv-number-box {
            padding: 6px 10px !important;
            border-radius: 4px !important;
          }
          .inv-header .inv-number-box div:first-child { font-size: 7px !important; }
          .inv-header .inv-number-box div:last-child { font-size: 12px !important; }

          .inv-details {
            gap: 6px !important;
            margin-bottom: 10px !important;
            padding: 8px !important;
            border-radius: 6px !important;
          }
          .inv-details .inv-card {
            padding: 8px !important;
            border-radius: 4px !important;
          }
          .inv-details h3 {
            font-size: 7px !important;
            margin-bottom: 6px !important;
            padding-bottom: 3px !important;
          }
          .inv-details .inv-card div { font-size: 8px !important; line-height: 1.5 !important; }
          .inv-details .inv-card div div { font-size: 8px !important; }
          .inv-details .inv-customer-name { font-size: 10px !important; margin-bottom: 3px !important; }

          .inv-products {
            margin-bottom: 10px !important;
          }
          .inv-products > h3 { font-size: 7px !important; margin-bottom: 6px !important; }
          .inv-products table { border-radius: 6px !important; }
          .inv-products th {
            padding: 6px 6px !important;
            font-size: 7px !important;
          }
          .inv-products td {
            padding: 6px 6px !important;
            font-size: 8px !important;
          }
          .inv-products td div { font-size: 8px !important; }
          .inv-products .inv-product-name { font-size: 9px !important; margin-bottom: 2px !important; }
          .inv-products .inv-qty-badge {
            padding: 3px 6px !important;
            border-radius: 4px !important;
            font-size: 8px !important;
          }

          .inv-total-section {
            margin-bottom: 10px !important;
          }
          .inv-total-section .inv-total-box {
            width: 100% !important;
          }
          .inv-total-section div { font-size: 8px !important; padding: 6px 8px !important; }
          .inv-total-section .inv-grand-total {
            padding: 8px 10px !important;
            border-radius: 0 0 6px 6px !important;
          }
          .inv-total-section .inv-grand-total div div:first-child { font-size: 7px !important; }
          .inv-total-section .inv-grand-total div div:last-child { font-size: 14px !important; }
          .inv-total-section .inv-grand-total .inv-emoji { display: none; }

          .inv-notes {
            padding: 8px 10px !important;
            border-radius: 6px !important;
            margin-bottom: 10px !important;
          }
          .inv-notes h4 { font-size: 7px !important; margin-bottom: 4px !important; }
          .inv-notes p { font-size: 8px !important; }

          .inv-footer {
            margin-top: 10px !important;
            padding-top: 8px !important;
          }
          .inv-footer div { font-size: 8px !important; margin-bottom: 4px !important; }
          .inv-footer .inv-thankyou { font-size: 10px !important; }
          .inv-footer .inv-contact-box {
            padding: 6px !important;
            margin-top: 6px !important;
          }
          .inv-footer .inv-contact-box p { font-size: 7px !important; }

          table tr { page-break-inside: avoid; }
        }
      `}</style>
    </>
  )
}

Invoice.propTypes = {
  saleId: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
}
