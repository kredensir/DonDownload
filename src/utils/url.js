/**
 * Validación y normalización de enlaces pegados por el usuario.
 * La validación definitiva (SSRF, listas de bloqueo, DRM) corresponde al backend.
 */

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'si', 'feature']

/**
 * @param {string} raw
 * @returns {{ ok: true, href: string, host: string } | { ok: false, error: string }}
 */
export function normalizeInput(raw) {
  const value = String(raw ?? '').trim()

  if (!value) {
    return { ok: false, error: 'Pega un enlace para empezar.' }
  }

  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`

  let parsed
  try {
    parsed = new URL(withScheme)
  } catch {
    return { ok: false, error: 'Ese enlace no parece válido. Revisa que esté completo.' }
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Solo aceptamos enlaces http o https.' }
  }

  if (!parsed.hostname.includes('.') || parsed.hostname.endsWith('.')) {
    return { ok: false, error: 'El enlace debe incluir un dominio válido.' }
  }

  for (const param of TRACKING_PARAMS) parsed.searchParams.delete(param)

  return {
    ok: true,
    href: parsed.toString(),
    host: parsed.hostname.replace(/^www\./, ''),
  }
}

/**
 * @param {string} href
 */
export function hostFromUrl(href) {
  try {
    return new URL(href).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
