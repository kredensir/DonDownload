import { randomBytes } from 'node:crypto'

function list(value) {
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

const isProduction = process.env.NODE_ENV === 'production'
const localMode = process.env.LOCAL_MODE === 'true'

const allowedHosts = list(process.env.ALLOWED_HOSTS)
const configured = allowedHosts.length > 0 || localMode

// Un fallo de configuración no debe tumbar el deploy: el servicio arranca,
// /health responde y los endpoints devuelven 503 con un mensaje claro.
if (!configured) {
  console.error(
    '[config] ALLOWED_HOSTS está vacío: el servicio arranca pero rechazará todos los enlaces. ' +
      'Añade los dominios permitidos en las variables de entorno de Render.',
  )
}

let downloadSecret = process.env.DOWNLOAD_SECRET || ''
let secretIsEphemeral = false

if (!downloadSecret) {
  downloadSecret = randomBytes(32).toString('hex')
  secretIsEphemeral = true
  console.warn(
    '[config] DOWNLOAD_SECRET no definido: se usa uno temporal. ' +
      'Los enlaces de descarga dejarán de ser válidos al reiniciar el servicio.',
  )
}

if (isProduction && !process.env.PUBLIC_BASE_URL) {
  console.warn(
    '[config] PUBLIC_BASE_URL no definido: se usará el host de la petición para construir los enlaces de descarga.',
  )
}

if (!process.env.ALLOWED_ORIGINS && !localMode) {
  console.warn(
    '[config] ALLOWED_ORIGINS está vacío: se rechazarán las peticiones del navegador. ' +
      'Añade el dominio del frontend (por ejemplo https://don-download.vercel.app).',
  )
}

export const config = {
  isProduction,
  localMode,
  configured,
  port: Number(process.env.PORT) || 8787,
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  allowedHosts,
  downloadSecret,
  secretIsEphemeral,
  publicBaseUrl: String(process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
  tokenTtlSeconds: Number(process.env.TOKEN_TTL_SECONDS) || 600,
  maxFileBytes: Number(process.env.MAX_FILE_BYTES) || 4 * 1024 ** 3,
  upstreamTimeoutMs: Number(process.env.UPSTREAM_TIMEOUT_MS) || 15000,
  // Rutas explícitas a las herramientas locales. Si están vacías se buscan
  // en .tools/ y, como último recurso, en el PATH del sistema.
  ytdlpPath: String(process.env.YTDLP_PATH || '').trim(),
  ffmpegPath: String(process.env.FFMPEG_PATH || '').trim(),
}
