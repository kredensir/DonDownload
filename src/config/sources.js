/**
 * Fuentes que la interfaz reconoce para mostrar el nombre y el color de la
 * plataforma. La disponibilidad real de cada fuente depende de las
 * integraciones autorizadas del backend y de los términos de cada servicio.
 * Activa únicamente las fuentes cuyo uso esté permitido.
 */
export const sources = [
  { id: 'youtube', name: 'YouTube', hosts: ['youtube.com', 'youtu.be', 'm.youtube.com'], color: '#ff3b30' },
  { id: 'vimeo', name: 'Vimeo', hosts: ['vimeo.com'], color: '#1ab7ea' },
  { id: 'tiktok', name: 'TikTok', hosts: ['tiktok.com', 'vm.tiktok.com'], color: '#111111' },
  { id: 'instagram', name: 'Instagram', hosts: ['instagram.com'], color: '#c13584' },
  { id: 'facebook', name: 'Facebook', hosts: ['facebook.com', 'fb.watch'], color: '#1877f2' },
  { id: 'x', name: 'X', hosts: ['x.com', 'twitter.com'], color: '#111111' },
  { id: 'twitch', name: 'Twitch', hosts: ['twitch.tv'], color: '#9146ff' },
  { id: 'dailymotion', name: 'Dailymotion', hosts: ['dailymotion.com', 'dai.ly'], color: '#0066dc' },
  { id: 'soundcloud', name: 'SoundCloud', hosts: ['soundcloud.com'], color: '#ff5500' },
  { id: 'bandcamp', name: 'Bandcamp', hosts: ['bandcamp.com'], color: '#1da0c3' },
  { id: 'archive', name: 'Internet Archive', hosts: ['archive.org'], color: '#4b4b4b' },
  { id: 'peertube', name: 'PeerTube', hosts: ['peertube.tv', 'framatube.org'], color: '#f1680d' },
]

/**
 * Devuelve la fuente conocida para un hostname, o un descriptor genérico.
 * @param {string} hostname
 */
export function detectSource(hostname = '') {
  const host = hostname.toLowerCase().replace(/^www\./, '')
  const match = sources.find((source) =>
    source.hosts.some((candidate) => host === candidate || host.endsWith(`.${candidate}`)),
  )

  if (match) return match

  const label = host.split('.').slice(0, -1).join('.') || host
  return {
    id: 'generic',
    name: label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Enlace',
    hosts: [],
    color: '#8e8e93',
  }
}
