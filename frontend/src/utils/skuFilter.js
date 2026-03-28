// Shared SKU filter constants and helpers
// SKU formats (new):
//   EXT:  EXT-001-040-NP   (4 parts: kategori-warna-ukuran-grade)
//   HC1:  HC1-001-040-SP   (4 parts: kategori-warna-ukuran-grade)
//   HC3:  HC3-001-040-SSP  (4 parts: kategori-warna-ukuran-grade)

export const SKU_FILTERS = {
  layer: [
    { value: '', label: 'Semua' },
    { value: '1L', label: '1 Layer' },
    { value: '3L', label: '3 Layer' },
  ],
  ukuran: [
    { value: '', label: 'Semua' },
    ...['040','045','050','055','060','065','070'].map(v => ({ value: v, label: `${parseInt(v)} cm` })),
  ],
  warna: [
    { value: '', label: 'Semua' },
    { value: '001', label: 'Hitam' },
    { value: '002', label: 'Brown #1 / Brown #4' },
    { value: '003', label: 'Brown #2 / Brown #6' },
    { value: '004', label: 'Brown #4 / Brown #8' },
    { value: '005', label: 'Brown #6 / Brown #10' },
    { value: '006', label: 'Brown #8 / Gray' },
    { value: '007', label: 'Brown #10' },
    { value: '008', label: 'Brown #12' },
    { value: '009', label: 'Blonde' },
    { value: '010', label: 'Abu-Abu' },
    { value: '011', label: 'Pelangi' },
  ],
  tipe: [
    { value: '', label: 'Semua' },
    { value: 'N', label: 'Natural' },
    { value: 'S', label: 'Smoothing' },
  ],
  grade: [
    { value: '', label: 'Semua' },
    { value: 'P', label: 'Premium' },
    { value: 'SP', label: 'Super Premium' },
  ],
}

export const EMPTY_FILTERS = { layer: '', ukuran: '', warna: '', tipe: '', grade: '' }

export function parseSku(sku) {
  const parts = sku.split('-')

  // New format: EXT-001-040-NP or HC1-001-040-SP or HC3-001-040-SSP (4 parts)
  if (parts.length === 4) {
    const [kategori, warnaCode, ukuran, gradeCode] = parts

    // Determine layer from kategori
    let layer = ''
    if (kategori === 'HC1') layer = '1L'
    else if (kategori === 'HC3') layer = '3L'

    // Determine tipe from grade code
    let tipe = ''
    if (gradeCode === 'NP' || gradeCode === 'NSP') tipe = 'N'
    else if (gradeCode === 'SP' || gradeCode === 'SSP') tipe = 'S'

    // Determine grade (P or SP)
    let grade = ''
    if (gradeCode === 'NP' || gradeCode === 'SP') grade = 'P'
    else if (gradeCode === 'NSP' || gradeCode === 'SSP') grade = 'SP'

    return { kategori, layer, ukuran, warna: warnaCode, tipe, grade }
  }

  return null
}

export function matchesSkuFilters(sku, filters) {
  const parsed = parseSku(sku)
  if (!parsed) return false
  if (filters.layer && parsed.layer !== filters.layer) return false
  if (filters.ukuran && parsed.ukuran !== filters.ukuran) return false
  if (filters.warna && parsed.warna !== filters.warna) return false
  if (filters.tipe && parsed.tipe !== filters.tipe) return false
  if (filters.grade && parsed.grade !== filters.grade) return false
  return true
}

export function hasActiveSkuFilters(filters) {
  return Object.values(filters).some(v => v !== '')
}

export const SKU_FILTER_LABELS = {
  layer: 'Layer',
  ukuran: 'Ukuran',
  warna: 'Warna',
  tipe: 'Tipe',
  grade: 'Grade',
}

export function getActiveFilterSummary(filters) {
  return Object.entries(filters)
    .filter(([, v]) => v !== '')
    .map(([key, value]) => {
      const option = SKU_FILTERS[key]?.find(o => o.value === value)
      return option?.label ?? value
    })
    .join(' · ')
}
