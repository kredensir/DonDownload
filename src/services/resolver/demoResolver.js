/**
 * Resolvedor de demostración.
 *
 * No extrae contenido real ni contacta con ninguna plataforma: genera
 * metadatos plausibles y deterministas a partir del enlace para poder
 * recorrer y validar toda la interfaz sin backend.
 */

import { detectSource } from '@/config/sources'
import { hostFromUrl } from '@/utils/url'

const DEMO_TITLES = [
  'Charla de producto',
  'Sesión acústica en directo',
  'Resumen semanal',
  'Tutorial de fotografía',
  'Entrevista en estudio',
  'Concierto benéfico',
  'Clase magistral de diseño',
  'Documental breve',
]

const VIDEO_PROFILES = [
  { height: 2160, label: '2160p', detail: '4K UHD · H.265 · 60 fps', bitrateKbps: 14000, container: 'mp4' },
  { height: 1440, label: '1440p', detail: 'QHD · VP9 · 60 fps', bitrateKbps: 8000, container: 'webm' },
  { height: 1080, label: '1080p', detail: 'Full HD · H.264 · 30 fps', bitrateKbps: 4500, container: 'mp4' },
  { height: 720, label: '720p', detail: 'HD · H.264 · 30 fps', bitrateKbps: 2500, container: 'mp4' },
  { height: 480, label: '480p', detail: 'SD · H.264 · 30 fps', bitrateKbps: 1200, container: 'mp4' },
  { height: 360, label: '360p', detail: 'SD · H.264 · 30 fps', bitrateKbps: 700, container: 'mp4' },
]

const AUDIO_PROFILES = [
  { label: '320 kbps', detail: 'MP3 · 320 kbps · 44,1 kHz', bitrateKbps: 320, container: 'mp3' },
  { label: '256 kbps', detail: 'M4A · 256 kbps · 44,1 kHz', bitrateKbps: 256, container: 'm4a' },
  { label: '128 kbps', detail: 'MP3 · 128 kbps · 44,1 kHz', bitrateKbps: 128, container: 'mp3' },
]

/** Hash FNV-1a: suficiente para que el resultado sea estable entre recargas. */
function hash(value) {
  let result = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) {
    result ^= value.charCodeAt(i)
    result = Math.imul(result, 0x01000193)
  }
  return result >>> 0
}

function bytesFor(durationSeconds, bitrateKbps) {
  return Math.round((bitrateKbps * 1000 * durationSeconds) / 8)
}

/**
 * @param {string} url
 * @returns {Promise<import('./index').MediaResult>}
 */
export async function analyzeDemo(url) {
  const seed = hash(url)
  const domain = hostFromUrl(url) || 'ejemplo.com'
  const source = detectSource(domain)

  const durationSeconds = 45 + (seed % 556)
  const title = DEMO_TITLES[seed % DEMO_TITLES.length]

  // Cuantas más "señales" tenga el hash, más calidades ofrecemos.
  const videoCount = 3 + (seed % 4)
  const videoProfiles = VIDEO_PROFILES.slice(0, Math.min(videoCount, VIDEO_PROFILES.length))

  const formats = [
    ...videoProfiles.map((profile, index) => ({
      id: `v-${profile.height}`,
      kind: 'video',
      label: profile.label,
      detail: profile.detail,
      container: profile.container,
      height: profile.height,
      bitrateKbps: profile.bitrateKbps,
      approxBytes: bytesFor(durationSeconds, profile.bitrateKbps),
      recommended: index === Math.min(2, videoProfiles.length - 1),
    })),
    ...AUDIO_PROFILES.map((profile) => ({
      id: `a-${profile.bitrateKbps}`,
      kind: 'audio',
      label: profile.label,
      detail: profile.detail,
      container: profile.container,
      bitrateKbps: profile.bitrateKbps,
      approxBytes: bytesFor(durationSeconds, profile.bitrateKbps),
      recommended: profile.bitrateKbps === 256,
    })),
  ]

  await new Promise((resolve) => window.setTimeout(resolve, 620))

  return {
    id: `demo-${seed.toString(36)}`,
    url,
    title,
    subtitle: `Contenido de demostración · ${domain}`,
    source,
    domain,
    durationSeconds,
    thumbnail: null,
    demo: true,
    formats,
  }
}
