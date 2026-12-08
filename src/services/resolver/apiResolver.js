/**
 * Cliente del servicio de resolución.
 *
 * El backend es el único responsable de decidir qué enlaces se pueden
 * procesar. Debe aplicar listas de bloqueo, límites de uso y, sobre todo,
 * abstenerse de eludir DRM o de acceder a contenido privado o de pago.
 */

import { detectSource } from '@/config/sources'

const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || ''
// "self" sirve el frontend desde el propio backend (modo local): la API vive
// en el mismo origen y no hace falta URL absoluta ni CORS.
const API_BASE =
  RAW_API_BASE === 'self' ? window.location.origin : RAW_API_BASE.replace(/\/+$/, '')
// Render free tier duerme la instancia: el primer análisis puede tardar en
// despertar. En modo local, yt-dlp puede tardar en extraer la metadata.
const TIMEOUT_MS = 60000

export class ResolverError extends Error {
  constructor(message, code = 'unknown') {
    super(message)
    this.name = 'ResolverError'
    this.code = code
  }
}

const MESSAGES = {
  invalid: 'El enlace no es válido o el contenido no está disponible.',
  unsupported: 'Todavía no podemos procesar enlaces de esa fuente.',
  restricted: 'Ese contenido es privado, de pago o está protegido. No podemos descargarlo.',
  rate_limit: 'Has hecho demasiadas solicitudes seguidas. Espera unos segundos.',
  too_large: 'El archivo es demasiado grande para descargarlo desde aquí.',
  wrong_type: 'Ese enlace no apunta a un archivo de video o audio.',
  unavailable: 'El servicio está tardando más de lo normal. Inténtalo de nuevo.',
  network: 'No hemos podido conectar con el servicio. Revisa tu conexión.',
  unknown: 'Algo no ha ido bien. Inténtalo de nuevo en un momento.',
}

function httpError(status, code = '') {
  if (code === 'host_not_allowed' || code === 'origin_not_allowed') {
    return new ResolverError(
      'Ese dominio no está autorizado. Solo procesamos archivos directos y fuentes con licencia.',
      'unsupported_host',
    )
  }
  if (code === 'unsupported_type') return new ResolverError(MESSAGES.wrong_type, 'wrong_type')
  if (code === 'file_too_large' || code === 'payload_too_large') {
    return new ResolverError(MESSAGES.too_large, 'too_large')
  }
  if (code === 'expired_token') {
    return new ResolverError('El enlace de descarga ha caducado. Vuelve a analizarlo.', 'expired')
  }
  if (code === 'not_configured') {
    return new ResolverError(
      'El servicio de descargas todavía no está configurado. Inténtalo más tarde.',
      'not_configured',
    )
  }
  if (code === 'ytdlp_missing') {
    return new ResolverError(
      'Falta yt-dlp en este equipo. Ejecuta "npm run local" para instalarlo.',
      'missing_tool',
    )
  }
  if (code === 'ffmpeg_missing') {
    return new ResolverError(
      'Falta ffmpeg para unir el vídeo y el audio. Ejecuta "npm run local" para instalarlo.',
      'missing_tool',
    )
  }
  if (code === 'drm_protected') {
    return new ResolverError(MESSAGES.restricted, 'restricted')
  }
  if (status === 400 || status === 422) return new ResolverError(MESSAGES.invalid, 'invalid')
  if (status === 404) return new ResolverError(MESSAGES.unsupported, 'unsupported')
  if (status === 403 || status === 451) return new ResolverError(MESSAGES.restricted, 'restricted')
  if (status === 413) return new ResolverError(MESSAGES.too_large, 'too_large')
  if (status === 415) return new ResolverError(MESSAGES.wrong_type, 'wrong_type')
  if (status === 429) return new ResolverError(MESSAGES.rate_limit, 'rate_limit')
  return new ResolverError(MESSAGES.unavailable, 'unavailable')
}

async function request(path, body) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
      credentials: 'omit',
      mode: 'cors',
    })

    if (!response.ok) {
      let code = ''
      try {
        code = (await response.json())?.error?.code ?? ''
      } catch {
        /* respuesta sin JSON */
      }
      throw httpError(response.status, code)
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ResolverError) throw error
    if (error.name === 'AbortError') throw new ResolverError(MESSAGES.unavailable, 'unavailable')
    throw new ResolverError(MESSAGES.network, 'network')
  } finally {
    window.clearTimeout(timer)
  }
}

function normalizeFormat(format, index) {
  const kind = format.kind === 'audio' ? 'audio' : 'video'
  const bitrateKbps = Number(format.bitrateKbps) || 0

  return {
    id: String(format.id ?? `${kind}-${index}`),
    kind,
    label: String(format.label ?? (kind === 'audio' ? 'Audio' : 'Vídeo')),
    detail: String(format.detail ?? ''),
    container: String(format.container ?? (kind === 'audio' ? 'mp3' : 'mp4')),
    height: Number(format.height) || undefined,
    bitrateKbps,
    approxBytes: Number(format.approxBytes) || 0,
    recommended: Boolean(format.recommended),
  }
}

/**
 * @param {string} url
 * @returns {Promise<import('./index').MediaResult>}
 */
export async function analyzeRemote(url) {
  const payload = await request('/v1/analyze', { url })

  if (!payload || !Array.isArray(payload.formats) || payload.formats.length === 0) {
    throw new ResolverError(MESSAGES.unsupported, 'unsupported')
  }

  const domain = String(payload.domain || '').replace(/^www\./, '')

  return {
    id: String(payload.id ?? ''),
    url,
    title: String(payload.title ?? 'Contenido sin título'),
    subtitle: String(payload.subtitle ?? domain),
    source: payload.source ?? detectSource(domain),
    domain,
    durationSeconds: Number(payload.durationSeconds) || 0,
    thumbnail: payload.thumbnail ?? null,
    demo: false,
    formats: payload.formats.map(normalizeFormat),
  }
}

/**
 * @param {import('./index').MediaResult} media
 * @param {import('./index').MediaFormat} format
 * @returns {Promise<{ url: string, filename: string, demo: false }>}
 */
export async function requestRemoteDownload(media, format) {
  const payload = await request('/v1/download', {
    mediaId: media.id,
    formatId: format.id,
    url: media.url,
  })

  if (!payload?.url) throw new ResolverError(MESSAGES.unavailable, 'unavailable')

  return {
    url: payload.url,
    filename: String(payload.filename ?? `dondownload.${format.container}`),
    demo: false,
  }
}

/**
 * Despierta la instancia del backend (Render Free duerme tras inactividad).
 * Es de mejor esfuerzo: nunca lanza ni bloquea la interfaz.
 */
export function warmUp() {
  if (!API_BASE || typeof fetch !== 'function') return Promise.resolve(false)

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 20000)

  return fetch(`${API_BASE}/health`, {
    method: 'GET',
    mode: 'cors',
    credentials: 'omit',
    cache: 'no-store',
    signal: controller.signal,
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => window.clearTimeout(timer))
}
