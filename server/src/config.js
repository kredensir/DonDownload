import { randomBytes } from 'node:crypto'

function list(value) {
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

const isProduction = process.env.NODE_ENV === 'production'

const allowedHosts = list(process.env.ALLOWED_HOSTS)

if (allowedHosts.length === 0) {
  throw new Error(
    'ALLOWED_HOSTS es obligatorio. Indica los dominios desde los que se pueden resolver o servir archivos.',
  )
}

let downloadSecret = process.env.DOWNLOAD_SECRET || ''

if (!downloadSecret) {
  if (isProduction) {
    throw new Error('DOWNLOAD_SECRET es obligatorio en producción.')
  }
  downloadSecret = randomBytes(32).toString('hex')
  console.warn('[config] DOWNLOAD_SECRET no definido: se usa uno temporal para desarrollo.')
}

export const config = {
  isProduction,
  port: Number(process.env.PORT) || 8787,
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  allowedHosts,
  downloadSecret,
  publicBaseUrl: String(process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
  tokenTtlSeconds: Number(process.env.TOKEN_TTL_SECONDS) || 600,
  maxFileBytes: Number(process.env.MAX_FILE_BYTES) || 4 * 1024 ** 3,
  upstreamTimeoutMs: Number(process.env.UPSTREAM_TIMEOUT_MS) || 15000,
}
