import { createHash } from 'node:crypto'
import { AppError, safeFetch } from '../security.js'
import { config } from '../config.js'
import {
  containerFromMime,
  extensionFromUrl,
  filenameFromResponse,
  isMediaType,
  kindFromType,
  resolutionFrom,
  titleFromFilename,
} from '../media.js'

function upstreamError(status) {
  if (status === 404 || status === 410) {
    return new AppError(404, 'not_found', 'El archivo no existe o ya no está disponible.')
  }
  if (status === 401 || status === 403) {
    return new AppError(403, 'restricted', 'El archivo requiere autorización y no podemos acceder.')
  }
  return new AppError(502, 'upstream_error', 'El servidor de origen no ha respondido correctamente.')
}

async function requestMetadata(target) {
  let response = await safeFetch(target.href, { method: 'HEAD', timeoutMs: 12000 })

  // Algunos servidores no admiten HEAD: pedimos un solo byte.
  if (response.status === 405 || response.status === 501) {
    response = await safeFetch(target.href, {
      method: 'GET',
      headers: { Range: 'bytes=0-0' },
      timeoutMs: 12000,
    })
    response.body?.cancel().catch(() => {})
    if (!response.ok && response.status !== 206) throw upstreamError(response.status)
    return response
  }

  if (!response.ok) throw upstreamError(response.status)
  return response
}

/**
 * Proveedor de archivos directos: solo trabaja con URLs que ya apuntan a un
 * archivo de audio o video servido públicamente. No extrae contenido de
 * plataformas ni elude protecciones.
 */
export async function analyzeDirectFile(target) {
  const response = await requestMetadata(target)

  const rawType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  const urlExtension = extensionFromUrl(target.pathname)
  const container = containerFromMime(rawType, urlExtension || 'mp4')

  if (!isMediaType(rawType) && !(rawType === 'application/octet-stream' && urlExtension)) {
    throw new AppError(415, 'unsupported_type', 'El enlace no apunta a un archivo de video o audio.')
  }

  let bytes = Number(response.headers.get('content-length')) || 0

  const contentRange = response.headers.get('content-range')
  if (contentRange) {
    const total = contentRange.match(/\/(\d+)$/)
    if (total) bytes = Number(total[1]) || bytes
  }

  if (bytes > config.maxFileBytes) {
    throw new AppError(413, 'file_too_large', 'El archivo supera el tamaño máximo permitido.')
  }

  const filename = filenameFromResponse(response, target, container)
  const title = titleFromFilename(filename)
  const kind = kindFromType(rawType, container)
  const resolution = resolutionFrom(filename, target.pathname)
  const domain = target.hostname.replace(/^www\./, '')
  const label = domain.split('.')[0] || domain

  return {
    id: `f${createHash('sha256').update(target.href).digest('hex').slice(0, 16)}`,
    url: target.href,
    title,
    subtitle: `Archivo directo · ${domain}`,
    source: {
      id: 'direct',
      name: label.charAt(0).toUpperCase() + label.slice(1),
      color: '#007aff',
    },
    domain,
    durationSeconds: 0,
    thumbnail: null,
    demo: false,
    formats: [
      {
        id: 'original',
        kind,
        label: resolution.label,
        detail: `${container.toUpperCase()} · ${kind === 'video' ? 'Video' : 'Audio'}`,
        container,
        height: resolution.height,
        bitrateKbps: 0,
        approxBytes: bytes,
        recommended: true,
        filename,
      },
    ],
  }
}
