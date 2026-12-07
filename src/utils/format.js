const UNITS = ['B', 'KB', 'MB', 'GB', 'TB']

/**
 * @param {number} bytes
 * @param {number} decimals
 */
export function formatBytes(bytes, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1)
  const value = bytes / 1024 ** exponent
  const fixed = exponent === 0 ? String(Math.round(value)) : value.toFixed(decimals)
  return `${fixed.replace('.', ',')} ${UNITS[exponent]}`
}

/**
 * Segundos -> m:ss o h:mm:ss
 * @param {number} seconds
 */
export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m)
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/**
 * @param {number} kbps
 */
export function formatBitrate(kbps) {
  if (!Number.isFinite(kbps) || kbps <= 0) return ''
  return kbps >= 1000 ? `${(kbps / 1000).toFixed(1).replace('.', ',')} Mbps` : `${Math.round(kbps)} kbps`
}
