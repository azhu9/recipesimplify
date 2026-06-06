const SIMPLE_FRACTIONS = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
]

function parseToken(token) {
  const t = token.trim()
  if (!t) return null

  const mixed = t.match(/^(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])

  const fraction = t.match(/^(\d+)\/(\d+)$/)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])

  if (/^\d+(\.\d+)?$/.test(t)) return Number(t)

  return null
}

function formatNumber(value) {
  if (value == null || Number.isNaN(value)) return null
  const rounded = Math.round(value * 1000) / 1000
  const whole = Math.floor(rounded)
  const frac = rounded - whole

  if (frac < 0.01) return String(whole)

  for (const [fracValue, symbol] of SIMPLE_FRACTIONS) {
    if (Math.abs(frac - fracValue) < 0.04) {
      return whole > 0 ? `${whole}${symbol}` : symbol
    }
  }

  return String(Math.round(rounded * 100) / 100)
}

/**
 * Scales a free-text quantity ("1", "1 1/2", "2-3", "0.5") by a numeric
 * factor, preserving ranges and rendering common fractions with glyphs.
 * Returns the original string unchanged when it can't confidently parse it.
 */
export function scaleQuantity(quantity, factor) {
  if (!quantity || typeof quantity !== 'string') return quantity
  if (factor === 1) return quantity

  const trimmed = quantity.trim()
  const rangeMatch = trimmed.match(/^(.+?)\s*(-|–|to)\s*(.+)$/i)
  if (rangeMatch) {
    const [, a, sep, b] = rangeMatch
    const scaledA = scaleQuantity(a, factor)
    const scaledB = scaleQuantity(b, factor)
    if (scaledA !== a || scaledB !== b) {
      return `${scaledA}${sep.trim().toLowerCase() === 'to' ? ' to ' : sep}${scaledB}`
    }
  }

  const value = parseToken(trimmed)
  if (value == null) return quantity

  const formatted = formatNumber(value * factor)
  return formatted ?? quantity
}
