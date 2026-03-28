/**
 * Format number with Indonesian thousand separators (dots)
 * @param {number|string} value - The number to format
 * @returns {string} Formatted number (e.g., "250.000")
 */
export const formatNumberWithThousands = (value) => {
  if (!value && value !== 0) return ''

  // Remove any existing formatting
  const numericValue = String(value).replace(/\D/g, '')

  if (!numericValue) return ''

  // Format with thousand separators
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Number(numericValue))
}

/**
 * Parse formatted number string back to plain number
 * @param {string} formattedValue - Formatted number string (e.g., "250.000")
 * @returns {number} Plain number (e.g., 250000)
 */
export const parseFormattedNumber = (formattedValue) => {
  if (!formattedValue) return 0

  // Remove dots (thousand separators) and parse
  const cleanValue = String(formattedValue).replace(/\./g, '')
  const parsed = parseInt(cleanValue, 10)

  return isNaN(parsed) ? 0 : parsed
}

/**
 * Format number as Indonesian Rupiah currency
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency (e.g., "Rp 250.000")
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}
