import { createHmac, timingSafeEqual } from 'node:crypto'
import { config } from './config.js'
import { AppError } from './security.js'

function sign(value) {
  return createHmac('sha256', config.downloadSecret).update(value).digest('base64url')
}

/**
 * Token de descarga firmado y caducable. Evita exponer la URL original y
 * limita el tiempo durante el que se puede usar el proxy.
 */
export function signDownload({ url, filename, ...extra }) {
  const payload = {
    ...extra,
    u: url,
    f: filename,
    e: Math.floor(Date.now() / 1000) + config.tokenTtlSeconds,
  }

  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${data}.${sign(data)}`
}

export function verifyDownload(token) {
  const [data, signature] = String(token || '').split('.')

  if (!data || !signature) {
    throw new AppError(400, 'invalid_token', 'El enlace de descarga no es válido.')
  }

  const expected = sign(data)
  const provided = Buffer.from(signature)
  const reference = Buffer.from(expected)

  if (provided.length !== reference.length || !timingSafeEqual(provided, reference)) {
    throw new AppError(400, 'invalid_token', 'El enlace de descarga no es válido.')
  }

  let payload
  try {
    payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
  } catch {
    throw new AppError(400, 'invalid_token', 'El enlace de descarga no es válido.')
  }

  if (!payload?.u || !payload?.e || payload.e < Math.floor(Date.now() / 1000)) {
    throw new AppError(410, 'expired_token', 'El enlace de descarga ha caducado. Vuelve a analizarlo.')
  }

  return payload
}
