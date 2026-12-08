/**
 * Formats an INR amount (in rupees) into compact Indian notation (₹1.5Cr, ₹80L, ₹25K, ₹0).
 */
export function formatINRCompact(rupees: number): string {
  if (!Number.isFinite(rupees) || rupees <= 0) return '₹0'
  if (rupees >= 10_000_000) {
    const cr = rupees / 10_000_000
    const formatted = Number.isInteger(cr) || cr >= 10 ? cr.toFixed(0) : cr.toFixed(1).replace(/\.0$/, '')
    return `₹${formatted}Cr`
  }
  if (rupees >= 100_000) {
    const lakhs = rupees / 100_000
    const formatted =
      lakhs >= 10 ? Math.round(lakhs).toString() : lakhs.toFixed(1).replace(/\.0$/, '')
    return `₹${formatted}L`
  }
  if (rupees >= 1_000) {
    return `₹${Math.round(rupees / 1_000)}K`
  }
  return `₹${Math.round(rupees).toLocaleString('en-IN')}`
}

/**
 * Formats a value already in Lakhs (e.g. 150 -> ₹1.5Cr, 50 -> ₹50L, 0 -> ₹0).
 */
export function formatLakhsTick(lakhs: number): string {
  if (!Number.isFinite(lakhs) || lakhs <= 0) return '₹0'
  if (lakhs >= 100) {
    const cr = lakhs / 100
    const str = Number.isInteger(cr) ? `${cr}.0` : cr.toFixed(1)
    return `₹${str === '1.0' && lakhs === 100 ? '1.0' : str.replace(/\.0$/, '')}Cr`
  }
  return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1).replace(/\.0$/, '')}L`
}

/**
 * Builds 4-5 clean Y-axis ticks (in Lakhs) that nicely enclose maxLakhs.
 */
export function buildNiceLakhsAxis(maxLakhs: number, tickCount = 4): {
  yMax: number
  yTicks: number[]
} {
  const safeMax = Math.max(maxLakhs, 10)
  const rawStep = safeMax / (tickCount - 1)

  const candidates = [5, 10, 15, 20, 25, 50, 75, 100, 150, 200, 250, 500, 1000]
  const step = candidates.find((c) => c >= rawStep) ?? Math.ceil(rawStep / 100) * 100

  const yTicks: number[] = []
  for (let i = 0; i < tickCount; i++) {
    yTicks.push(i * step)
  }
  const topTick = yTicks[yTicks.length - 1]
  return {
    yMax: Math.max(topTick, Math.ceil(safeMax * 1.05)),
    yTicks,
  }
}
