import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Package, X, ChevronDown, Layers, Filter } from 'lucide-react'
import PropTypes from 'prop-types'
import { SKU_FILTERS, SKU_FILTER_LABELS, EMPTY_FILTERS, matchesSkuFilters, hasActiveSkuFilters } from '../utils/skuFilter'

/**
 * Extract numeric size (cm) from SKU.
 * New format: EXT-001-040-NP → 40 (third segment)
 */
function extractSize(sku) {
  const parts = sku.split('-')
  if (parts.length === 4) {
    const n = Number.parseInt(parts[2], 10)
    if (!isNaN(n)) return n
  }
  // Old format fallback
  const match = sku.match(/^0*(\d+)/)
  return match ? Number.parseInt(match[1], 10) : 0
}

/**
 * Sort products: group by category, then by size ascending within each group
 */
function sortProducts(products) {
  return [...products].sort((a, b) => {
    const catA = (a.category_name || '').toLowerCase()
    const catB = (b.category_name || '').toLowerCase()
    if (catA !== catB) return catA.localeCompare(catB)
    const sizeA = extractSize(a.sku)
    const sizeB = extractSize(b.sku)
    if (sizeA !== sizeB) return sizeA - sizeB
    return a.sku.localeCompare(b.sku)
  })
}

/**
 * Group sorted products by category for sectioned display
 */
function groupByCategory(products) {
  const groups = []
  let currentCat = null

  for (const p of products) {
    const cat = p.category_name || 'Lainnya'
    if (cat !== currentCat) {
      groups.push({
        category: cat,
        color: p.category_color || 'var(--text-secondary)',
        items: [],
      })
      currentCat = cat
    }
    groups.at(-1).items.push(p)
  }

  return groups
}

export default function ProductPicker({ products, value, onChange }) {
  const [skuFilters, setSkuFilters] = useState(EMPTY_FILTERS)
  const [open, setOpen] = useState(false)
  const [highlightIndex, setHighlightIndex] = useState(-1)
  const wrapperRef = useRef(null)
  const listRef = useRef(null)

  const selected = products.find(p => p.id === Number.parseInt(value))
  const hasFilters = hasActiveSkuFilters(skuFilters)

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Filter, sort, and group products
  const filtered = useMemo(() => {
    const list = hasFilters
      ? products.filter(p => matchesSkuFilters(p.sku, skuFilters))
      : products
    return sortProducts(list)
  }, [products, skuFilters, hasFilters])

  const groups = useMemo(() => groupByCategory(filtered), [filtered])

  // Flat index for keyboard navigation
  const flatItems = useMemo(() => {
    const items = []
    for (const g of groups) {
      for (const p of g.items) items.push(p)
    }
    return items
  }, [groups])

  // Reset highlight on filter change
  useEffect(() => { setHighlightIndex(-1) }, [skuFilters])

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const el = listRef.current.querySelector(`[data-idx="${highlightIndex}"]`)
      if (el) el.scrollIntoView({ block: 'nearest' })
    }
  }, [highlightIndex])

  const handleSelect = useCallback((product) => {
    onChange(product)
    setSkuFilters(EMPTY_FILTERS)
    setOpen(false)
    setHighlightIndex(-1)
  }, [onChange])

  const handleClear = () => {
    onChange(null)
    setSkuFilters(EMPTY_FILTERS)
  }

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setOpen(true)
        e.preventDefault()
      }
      return
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightIndex(prev => prev < flatItems.length - 1 ? prev + 1 : 0)
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightIndex(prev => prev > 0 ? prev - 1 : flatItems.length - 1)
        break
      case 'Enter':
        e.preventDefault()
        if (highlightIndex >= 0 && flatItems[highlightIndex]) {
          handleSelect(flatItems[highlightIndex])
        }
        break
      case 'Escape':
        setOpen(false)
        setHighlightIndex(-1)
        break
    }
  }

  // ── Selected state ──
  if (selected) {
    const size = extractSize(selected.sku)
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: 'var(--bg-input)', border: '1px solid var(--accent, #4f8fee)',
        borderRadius: 'var(--radius-sm, 8px)', padding: '6px 10px',
        fontSize: '13px', height: '40px', boxSizing: 'border-box',
        transition: 'border-color 0.2s',
      }}>
        {selected.category_color && (
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
            background: selected.category_color,
          }} />
        )}
        <span style={{
          flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
          color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500,
        }}>
          {selected.name}
        </span>
        {size > 0 && (
          <span style={{
            fontSize: '10px', padding: '1px 5px', borderRadius: '4px', flexShrink: 0,
            background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-light)',
            color: 'var(--text-secondary)', fontWeight: 600,
          }}>
            {size}cm
          </span>
        )}
        <span style={{
          fontSize: '10px', padding: '2px 6px', borderRadius: '4px', flexShrink: 0,
          background: (selected.quantity || 0) > 0 ? 'rgba(91,173,122,0.15)' : 'rgba(239,68,68,0.15)',
          color: (selected.quantity || 0) > 0 ? 'var(--green, #5BAD7A)' : 'var(--red, #ef4444)',
          fontWeight: 600,
        }}>
          {(selected.quantity || 0) > 0 ? selected.quantity : 'Pending Produksi'}
        </span>
        <button type="button" onClick={handleClear} style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: '2px',
          color: 'var(--text-secondary)', display: 'flex', flexShrink: 0,
          borderRadius: '4px', transition: 'color 0.15s',
        }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--red, #ef4444)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
        >
          <X size={14} />
        </button>
      </div>
    )
  }

  // ── Filter/dropdown state ──
  let flatIdx = -1

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }} onKeyDown={handleKeyDown}>
      {/* Toggle button */}
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'var(--bg-input)', border: open ? '1px solid var(--accent, #4f8fee)' : '1px solid var(--border)',
          borderRadius: 'var(--radius-sm, 8px)', padding: '6px 10px',
          height: '40px', boxSizing: 'border-box', cursor: 'pointer',
          transition: 'border-color 0.2s, box-shadow 0.2s',
          boxShadow: open ? '0 0 0 3px rgba(79,143,238,0.12)' : 'none',
        }}
      >
        <Filter size={14} style={{ color: hasFilters ? 'var(--accent)' : 'var(--text-secondary)', flexShrink: 0 }} />
        <span style={{
          flex: 1, fontSize: '13px',
          color: hasFilters ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}>
          {hasFilters ? `${filtered.length} produk ditemukan` : 'Pilih produk...'}
        </span>
        {hasFilters && (
          <button type="button" onClick={(e) => { e.stopPropagation(); setSkuFilters(EMPTY_FILTERS) }} style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '2px',
            color: 'var(--text-secondary)', display: 'flex', flexShrink: 0,
          }}>
            <X size={12} />
          </button>
        )}
        <ChevronDown size={14} style={{
          color: 'var(--text-secondary)', flexShrink: 0,
          transform: open ? 'rotate(180deg)' : 'rotate(0)',
          transition: 'transform 0.2s',
        }} />
      </div>

      {/* Dropdown */}
      {open && (
        <div ref={listRef} role="menu" style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: 'var(--bg-elevated)', border: '1px solid var(--border-light)',
          borderRadius: '8px', maxHeight: '420px',
          overflowY: 'auto', zIndex: 9999,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.12)',
        }}>
          {/* Filter dropdowns */}
          <div style={{
            padding: '8px 10px', borderBottom: '1px solid var(--border-light)',
            display: 'flex', gap: '6px', flexWrap: 'wrap',
            position: 'sticky', top: 0, background: 'var(--bg-elevated)', zIndex: 2,
          }}>
            {Object.entries(SKU_FILTERS).map(([key, options]) => (
              <select
                key={key}
                value={skuFilters[key]}
                onChange={(e) => setSkuFilters(prev => ({ ...prev, [key]: e.target.value }))}
                style={{
                  padding: '5px 8px', borderRadius: '6px', fontSize: '11px',
                  border: '1px solid', cursor: 'pointer', flex: '1 1 0',
                  minWidth: '70px', maxWidth: '120px',
                  background: skuFilters[key] ? 'var(--accent)' : 'var(--bg-secondary)',
                  color: skuFilters[key] ? 'white' : 'var(--text-primary)',
                  borderColor: skuFilters[key] ? 'var(--accent)' : 'var(--border)',
                  outline: 'none',
                }}
              >
                <option value="" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                  {SKU_FILTER_LABELS[key]}
                </option>
                {options.filter(o => o.value).map(o => (
                  <option key={o.value} value={o.value} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                    {o.label}
                  </option>
                ))}
              </select>
            ))}
          </div>

          {/* Result count */}
          <div style={{
            padding: '5px 12px', fontSize: '10px', color: 'var(--text-secondary)',
            borderBottom: '1px solid var(--border-light)',
            position: 'sticky', top: '42px', background: 'var(--bg-elevated)', zIndex: 1,
            textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600,
          }}>
            {filtered.length} produk
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: '24px 14px', color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center' }}>
              <Package size={24} style={{ opacity: 0.3, marginBottom: '8px' }} />
              <div>Produk tidak ditemukan</div>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.category}>
                {/* Category header */}
                <div style={{
                  padding: '8px 12px', fontSize: '11px', fontWeight: 700,
                  color: group.color, textTransform: 'uppercase', letterSpacing: '0.5px',
                  background: 'var(--bg-secondary, rgba(255,255,255,0.03))',
                  borderBottom: '1px solid var(--border-light)',
                  position: 'sticky', top: '62px', zIndex: 1,
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  <Layers size={12} />
                  <span>{group.category}</span>
                  <span style={{
                    fontSize: '10px', fontWeight: 500, color: 'var(--text-secondary)',
                    marginLeft: 'auto',
                  }}>
                    {group.items.length}
                  </span>
                </div>

                {/* Product items */}
                {group.items.map((p) => {
                  flatIdx++
                  const idx = flatIdx
                  const isHighlighted = idx === highlightIndex
                  const size = extractSize(p.sku)

                  return (
                    <div key={p.id} data-idx={idx}
                      role="menuitem"
                      tabIndex={-1}
                      onClick={() => handleSelect(p)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSelect(p) }}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '7px 12px', cursor: 'pointer',
                        background: isHighlighted ? 'var(--bg-hover, rgba(255,255,255,0.06))' : 'transparent',
                        borderBottom: '1px solid var(--border-light)',
                        transition: 'background 0.1s',
                      }}
                    >
                      {/* Size badge */}
                      <div style={{
                        width: '34px', height: '34px', borderRadius: '6px', flexShrink: 0,
                        background: isHighlighted ? 'rgba(79,143,238,0.12)' : 'var(--bg-secondary, rgba(255,255,255,0.04))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '12px', fontWeight: 700,
                        color: isHighlighted ? 'var(--accent)' : 'var(--text-secondary)',
                        transition: 'all 0.1s',
                      }}>
                        {size > 0 ? size : <Package size={14} />}
                      </div>

                      {/* Product info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{
                            fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {p.name}
                          </span>
                        </div>
                      </div>

                      {/* Stock badge */}
                      <span style={{
                        fontSize: '10px', padding: '2px 8px', borderRadius: '4px', flexShrink: 0,
                        background: (p.quantity || 0) > 0 ? 'rgba(91,173,122,0.15)' : 'rgba(239,68,68,0.15)',
                        color: (p.quantity || 0) > 0 ? 'var(--green, #5BAD7A)' : 'var(--red, #ef4444)',
                        fontWeight: 600, minWidth: '36px', textAlign: 'center',
                      }}>
                        {(p.quantity || 0) > 0 ? p.quantity : 'Pending Produksi'}
                      </span>
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

ProductPicker.propTypes = {
  products: PropTypes.array.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
}
