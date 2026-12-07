const MIME_CONTAINERS = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-matroska': 'mkv',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/flac': 'flac',
}

const MEDIA_EXTENSIONS = new Set([
  'mp4',
  'webm',
  'mov',
  'mkv',
  'm4v',
  'mp3',
  'm4a',
  'aac',
  'ogg',
  'oga',
  'wav',
  'flac',
])

export function isMediaType(type = '') {
  return type.startsWith('video/') || type.startsWith('audio/')
}

export function containerFromMime(type = '', fallback = 'mp4') {
  return MIME_CONTAINERS[type] || fallback
}

export function extensionFromUrl(pathname = '') {
  let decoded = pathname
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    /* noop */
  }
  const match = decoded.match(/\.([a-z0-9]{2,5})$/i)
  const ext = match?.[1]?.toLowerCase()
  return ext && MEDIA_EXTENSIONS.has(ext) ? ext : null
}

export function kindFromType(type = '', ext = '') {
  if (type.startsWith('video/')) return 'video'
  if (type.startsWith('audio/')) return 'audio'
  return ext === 'mp3' || ext === 'm4a' || ext === 'aac' || ext === 'ogg' || ext === 'wav' || ext === 'flac'
    ? 'audio'
    : 'video'
}

export function resolutionFrom(...values) {
  const text = values.filter(Boolean).join(' ')
  const match = text.match(/\b(4320|2160|1440|1080|720|480|360|240)p\b/i)
  if (match) return { label: `${match[1]}p`, height: Number(match[1]) }
  if (/\b8k\b/i.test(text)) return { label: '4320p', height: 4320 }
  if (/\b4k\b/i.test(text)) return { label: '2160p', height: 2160 }
  return { label: 'Original', height: undefined }
}

export function sanitizeFilename(candidate, ext) {
  let name = String(candidate || '')
    .replace(/[\\/:*?"<>|\r\n\t]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)

  if (!name) name = 'archivo'
  if (!/\.[a-z0-9]{2,5}$/i.test(name)) name = `${name}.${ext || 'mp4'}`

  return name
}

export function filenameFromResponse(response, url, ext) {
  const disposition = response.headers.get('content-disposition') || ''
  let name = ''

  const extended = disposition.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)
  if (extended) {
    try {
      name = decodeURIComponent(extended[1].trim().replace(/^"|"$/g, ''))
    } catch {
      name = extended[1].trim()
    }
  }

  if (!name) {
    const plain = disposition.match(/filename\s*=\s*"?([^";]+)"?/i)
    if (plain) name = plain[1].trim()
  }

  if (!name) {
    const segment = url.pathname.split('/').filter(Boolean).pop() || ''
    try {
      name = decodeURIComponent(segment)
    } catch {
      name = segment
    }
  }

  return sanitizeFilename(name, ext)
}

export function titleFromFilename(filename) {
  const base = filename
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/[_+]+/g, ' ')
    .replace(/-+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!base) return 'Archivo de audio o video'
  return base.charAt(0).toUpperCase() + base.slice(1)
}

export function contentDisposition(filename) {
  const ascii = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_')
  const encoded = encodeURIComponent(filename)
    .replace(/'/g, '%27')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/\*/g, '%2A')

  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`
}
