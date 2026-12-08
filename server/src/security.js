import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { config } from './config.js'

export class AppError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function isHostAllowed(hostname) {
  const host = hostname.toLowerCase()

  return config.allowedHosts.some((pattern) => {
    if (pattern.startsWith('*.')) {
      const base = pattern.slice(2)
      return host === base || host.endsWith(`.${base}`)
    }
    return host === pattern
  })
}

function isPrivateAddress(address) {
  const family = isIP(address)

  if (family === 4) {
    const [a, b, c] = address.split('.').map(Number)
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    )
  }

  const value = address.toLowerCase()
  return (
    value === '::' ||
    value === '::1' ||
    value.startsWith('fc') ||
    value.startsWith('fd') ||
    value.startsWith('fe8') ||
    value.startsWith('fe9') ||
    value.startsWith('fea') ||
    value.startsWith('feb') ||
    value.startsWith('::ffff:')
  )
}

async function assertPublicHost(hostname) {
  if (isIP(hostname)) {
    if (isPrivateAddress(hostname)) {
      throw new AppError(400, 'invalid_url', 'La URL apunta a una dirección privada.')
    }
    return
  }

  let records
  try {
    records = await lookup(hostname, { all: true, verbatim: true })
  } catch {
    throw new AppError(400, 'invalid_url', 'No se ha podido resolver el dominio del enlace.')
  }

  if (records.length === 0 || records.some((record) => isPrivateAddress(record.address))) {
    throw new AppError(400, 'invalid_url', 'El dominio del enlace no es válido.')
  }
}

/**
 * Valida protocolo, puerto, credenciales, lista de hosts permitidos y que el
 * dominio no resuelva a una red privada.
 */
export async function assertAllowedUrl(rawUrl) {
  let url

  try {
    url = new URL(String(rawUrl))
  } catch {
    throw new AppError(400, 'invalid_url', 'El enlace no es válido.')
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new AppError(400, 'invalid_url', 'Solo se admiten enlaces http o https.')
  }

  if (url.username || url.password) {
    throw new AppError(400, 'invalid_url', 'El enlace no puede incluir credenciales.')
  }

  if (url.port && url.port !== '80' && url.port !== '443') {
    throw new AppError(400, 'invalid_url', 'El puerto del enlace no está permitido.')
  }

  if (!isHostAllowed(url.hostname)) {
    throw new AppError(403, 'host_not_allowed', 'Ese dominio no está autorizado en este servicio.')
  }

  await assertPublicHost(url.hostname)

  return url
}

/**
 * Valida protocolo, puerto, credenciales y que el dominio no resuelva a una
 * red privada, sin aplicar la lista blanca de hosts. Se usa en modo local,
 * donde el usuario decide qué enlaces procesar.
 */
export async function assertFetchableUrl(rawUrl) {
  let url

  try {
    url = new URL(String(rawUrl))
  } catch {
    throw new AppError(400, 'invalid_url', 'El enlace no es válido.')
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new AppError(400, 'invalid_url', 'Solo se admiten enlaces http o https.')
  }

  if (url.username || url.password) {
    throw new AppError(400, 'invalid_url', 'El enlace no puede incluir credenciales.')
  }

  if (url.port && url.port !== '80' && url.port !== '443') {
    throw new AppError(400, 'invalid_url', 'El puerto del enlace no está permitido.')
  }

  await assertPublicHost(url.hostname)

  return url
}

/**
 * fetch con redirecciones manuales: cada salto se vuelve a validar para evitar
 * que un host permitido redirija a la red interna.
 */
export async function safeFetch(target, options = {}, hops = 0) {
  if (hops > 3) {
    throw new AppError(502, 'too_many_redirects', 'El enlace redirige demasiadas veces.')
  }

  const { timeoutMs = config.upstreamTimeoutMs, ...init } = options
  const signal = timeoutMs > 0 ? AbortSignal.timeout(timeoutMs) : undefined

  let response
  try {
    response = await fetch(target, {
      ...init,
      redirect: 'manual',
      signal,
      headers: {
        'User-Agent': 'DonDownload/1.0 (+https://dondownload.com)',
        ...(init.headers || {}),
      },
    })
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new AppError(504, 'timeout', 'El servidor de origen ha tardado demasiado.')
    }
    throw new AppError(502, 'upstream_error', 'No se ha podido contactar con el servidor de origen.')
  }

  if ([301, 302, 303, 307, 308].includes(response.status)) {
    const location = response.headers.get('location')
    if (!location) throw new AppError(502, 'bad_redirect', 'Redirección sin destino.')

    const next = await assertAllowedUrl(new URL(location, target).href)
    response.body?.cancel().catch(() => {})
    return safeFetch(next.href, options, hops + 1)
  }

  return response
}
