import { analyzeDirectFile } from './directFile.js'

/**
 * Punto de extensión del backend.
 *
 * Aquí puedes añadir proveedores autorizados (por ejemplo, una API con licencia
 * que devuelva calidades y URLs de descarga). No añadas scraping de plataformas,
 * elusión de DRM ni acceso a contenido privado o de pago: además de incumplir
 * los términos de terceros, es la vía más rápida a una reclamación.
 *
 * @param {URL} target
 */
export async function resolveMedia(target) {
  return analyzeDirectFile(target)
}
