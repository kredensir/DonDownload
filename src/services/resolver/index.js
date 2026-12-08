import { analyzeDemo } from './demoResolver'
import { analyzeRemote, requestRemoteDownload, warmUp } from './apiResolver'

/**
 * @typedef {Object} MediaFormat
 * @property {string} id
 * @property {'video' | 'audio'} kind
 * @property {string} label
 * @property {string} detail
 * @property {string} container
 * @property {number} [height]
 * @property {number} bitrateKbps
 * @property {number} approxBytes
 * @property {boolean} [recommended]
 *
 * @typedef {Object} MediaResult
 * @property {string} id
 * @property {string} url
 * @property {string} title
 * @property {string} subtitle
 * @property {{ id: string, name: string, color: string }} source
 * @property {string} domain
 * @property {number} durationSeconds
 * @property {string | null} thumbnail
 * @property {boolean} demo
 * @property {MediaFormat[]} formats
 */

const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL

export const isDemoMode = !RAW_API_BASE

/**
 * Adelanta el arranque del backend en segundo plano. En Render Free la
 * instancia se suspende; este ping evita que el primer análisis pague la
 * espera completa del cold start. No hace nada en modo demo.
 */
export function prepareResolver() {
  if (isDemoMode) return
  warmUp()
}

/**
 * @param {string} url
 * @returns {Promise<MediaResult>}
 */
export function analyzeMedia(url) {
  return isDemoMode ? analyzeDemo(url) : analyzeRemote(url)
}

/**
 * @param {MediaResult} media
 * @param {MediaFormat} format
 * @returns {Promise<{ url?: string, filename: string, blob?: Blob, demo: boolean }>}
 */
export async function requestDownload(media, format) {
  if (!isDemoMode) return requestRemoteDownload(media, format)

  const manifest = {
    nota: 'Este archivo lo genera el modo demo de DonDownload. No contiene el vídeo ni el audio.',
    generado: new Date().toISOString(),
    media: {
      titulo: media.title,
      fuente: media.domain,
      duracionSegundos: media.durationSeconds,
    },
    formato: {
      id: format.id,
      calidad: format.label,
      contenedor: format.container,
      detalle: format.detail,
    },
  }

  return {
    demo: true,
    filename: `dondownload-demo-${media.id}-${format.id}.json`,
    blob: new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' }),
  }
}
