import { execFile, spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { config } from '../config.js'
import { AppError } from '../security.js'
import { contentDisposition, sanitizeFilename } from '../media.js'

const execFileAsync = promisify(execFile)

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url))

const CONTENT_TYPES = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
  mov: 'video/quicktime',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  opus: 'audio/ogg',
  ogg: 'audio/ogg',
  aac: 'audio/aac',
  flac: 'audio/flac',
  wav: 'audio/wav',
}

const SOURCES = {
  youtube: { id: 'youtube', name: 'YouTube', color: '#ff0033' },
  vimeo: { id: 'vimeo', name: 'Vimeo', color: '#1ab7ea' },
  soundcloud: { id: 'soundcloud', name: 'SoundCloud', color: '#ff5500' },
  tiktok: { id: 'tiktok', name: 'TikTok', color: '#111111' },
  twitter: { id: 'twitter', name: 'X', color: '#1d9bf0' },
  instagram: { id: 'instagram', name: 'Instagram', color: '#e1306c' },
  reddit: { id: 'reddit', name: 'Reddit', color: '#ff4500' },
  pornhub: { id: 'pornhub', name: 'Pornhub', color: '#f7941d' },
  xvideos: { id: 'xvideos', name: 'XVideos', color: '#111111' },
}

let toolsPromise = null

function findBundledFfmpeg() {
  const base = join(REPO_ROOT, '.tools', 'ffmpeg')
  if (!existsSync(base)) return null

  for (const dir of readdirSync(base)) {
    for (const name of ['ffmpeg.exe', 'ffmpeg']) {
      const candidate = join(base, dir, 'bin', name)
      if (existsSync(candidate)) return candidate
    }
  }

  return null
}

async function firstWorking(candidates, args) {
  for (const candidate of candidates) {
    if (!candidate) continue
    if (candidate !== 'yt-dlp' && candidate !== 'ffmpeg' && !existsSync(candidate)) continue

    try {
      await execFileAsync(candidate, args, { timeout: 15000, windowsHide: true })
      return candidate
    } catch {
      /* siguiente candidato */
    }
  }

  return null
}

export function getTools() {
  if (!toolsPromise) {
    toolsPromise = (async () => {
      const ytdlp = await firstWorking(
        [
          config.ytdlpPath,
          join(REPO_ROOT, '.tools', 'yt-dlp.exe'),
          join(REPO_ROOT, '.tools', 'yt-dlp'),
          'yt-dlp',
        ],
        ['--version'],
      )

      if (!ytdlp) {
        throw new AppError(
          503,
          'ytdlp_missing',
          'No se ha encontrado yt-dlp. Ejecuta "npm run local" para instalarlo en .tools/.',
        )
      }

      const ffmpeg = await firstWorking(
        [config.ffmpegPath, findBundledFfmpeg(), 'ffmpeg'],
        ['-version'],
      )

      if (!ffmpeg) {
        console.warn('[ytdlp] ffmpeg no encontrado: no se podrán unir pistas de video y audio.')
      }

      return { ytdlp, ffmpeg }
    })().catch((error) => {
      toolsPromise = null
      throw error
    })
  }

  return toolsPromise
}

function mapError(error) {
  const text = `${error?.stderr || ''} ${error?.message || ''}`

  if (/ytdlp_missing/.test(error?.code || '')) return error
  if (/Unsupported URL|no suitable InfoExtractor|Unable to extract/i.test(text)) {
    return new AppError(415, 'unsupported_type', 'Ese enlace no es compatible con yt-dlp.')
  }
  if (/Private video|login|log in|Sign in|authentication|cookies|members-only/i.test(text)) {
    return new AppError(403, 'restricted', 'El contenido es privado o requiere iniciar sesión.')
  }
  if (/DRM|protected by DRM/i.test(text)) {
    return new AppError(451, 'drm_protected', 'Ese contenido está protegido con DRM y no se puede descargar.')
  }
  if (/Video unavailable|not available|404|does not exist/i.test(text)) {
    return new AppError(404, 'not_found', 'El contenido no existe o ya no está disponible.')
  }
  if (/timed out|timeout/i.test(text)) {
    return new AppError(504, 'timeout', 'La plataforma ha tardado demasiado en responder.')
  }

  return new AppError(502, 'upstream_error', 'yt-dlp no ha podido procesar ese enlace.')
}

function sourceFrom(extractor, domain) {
  const key = String(extractor || '').toLowerCase().replace(/[^a-z]/g, '')

  for (const [name, source] of Object.entries(SOURCES)) {
    if (key.includes(name)) return { ...source }
  }

  const label = domain.split('.')[0] || domain
  return {
    id: key || 'generic',
    name: label.charAt(0).toUpperCase() + label.slice(1),
    color: '#007aff',
  }
}

function estimateBytes(format, duration) {
  const direct = Number(format.filesize) || Number(format.filesize_approx)
  if (direct) return direct

  const kbps = Number(format.tbr) || Number(format.vbr) || Number(format.abr) || 0
  if (kbps && duration) return Math.round((kbps * 1000 * duration) / 8)

  return 0
}

function pickThumbnail(data) {
  if (typeof data.thumbnail === 'string' && data.thumbnail) return data.thumbnail
  if (Array.isArray(data.thumbnails) && data.thumbnails.length) {
    return data.thumbnails[data.thumbnails.length - 1]?.url || null
  }
  return null
}

function buildFormats(data, title, duration, hasFfmpeg) {
  const raw = Array.isArray(data.formats) ? data.formats : []
  const videos = new Map()

  for (const format of raw) {
    if (!format?.format_id) continue
    if (!format.vcodec || format.vcodec === 'none') continue

    const height = Number(format.height) || 0
    if (!height) continue

    const muxed = Boolean(format.acodec && format.acodec !== 'none')
    if (!muxed && hasFfmpeg === false) continue
    const score = (Number(format.tbr) || 0) * 1000 + (muxed ? 500 : 0)
    const current = videos.get(height)

    if (!current || score > current.score) {
      videos.set(height, { format, score, muxed })
    }
  }

  // ¿Hay audio M4A disponible? La descarga lo prefiere para que los códecs
  // H.264/H.265 puedan unirse en MP4 en lugar de caer a MKV.
  const hasM4aAudio = raw.some(
    (format) =>
      format?.format_id &&
      (!format.vcodec || format.vcodec === 'none') &&
      String(format.ext || '').toLowerCase() === 'm4a',
  )

  const heights = [...videos.keys()].sort((a, b) => b - a).slice(0, 9)
  const formats = heights.map((height) => {
    const { format, muxed } = videos.get(height)
    const sourceExt = String(format.ext || 'mp4').toLowerCase()
    const needsMerge = !muxed
    // Con unión de pistas, yt-dlp produce MP4 solo si el vídeo es H.264/H.265
    // y el audio M4A. VP9/AV1 (o audio Opus) obligan a MKV. Se anticipa el
    // contenedor para que la interfaz muestre el formato real.
    const compatibleVideo = /^(avc|hev|hvc)/i.test(String(format.vcodec || ''))
    const ext = needsMerge ? (compatibleVideo && hasM4aAudio ? 'mp4' : 'mkv') : sourceExt
    const fps = Number(format.fps) || 0
    const bits = [ext.toUpperCase(), muxed ? 'Video + audio' : 'Vídeo']
    if (fps) bits.push(`${fps} fps`)

    return {
      id: String(format.format_id),
      kind: 'video',
      label: `${height}p`,
      detail: bits.join(' · '),
      container: ext,
      height,
      bitrateKbps: Math.round(Number(format.tbr) || 0),
      approxBytes: estimateBytes(format, duration),
      recommended: false,
      filename: sanitizeFilename(`${title} - ${height}p.${ext}`, ext),
      needsMerge,
    }
  })

  const audioByExt = new Map()

  for (const format of raw) {
    if (!format?.format_id) continue
    if (format.vcodec && format.vcodec !== 'none') continue
    if (!format.acodec || format.acodec === 'none') continue

    const abr = Number(format.abr) || Number(format.tbr) || 0
    const ext = String(format.ext || 'm4a').toLowerCase()
    const current = audioByExt.get(ext)

    if (!current || abr > current.abr) {
      audioByExt.set(ext, { format, abr })
    }
  }

  const audio = [...audioByExt.values()]
    .sort((a, b) => b.abr - a.abr)
    .slice(0, 3)
    .map(({ format, abr }) => {
      const ext = String(format.ext || 'm4a').toLowerCase()
      const kbps = Math.round(abr)
      const detail = kbps ? `${ext.toUpperCase()} · ${kbps} kbps` : `${ext.toUpperCase()} · Audio`

      return {
        id: String(format.format_id),
        kind: 'audio',
        label: kbps ? `${kbps} kbps` : 'Audio',
        detail,
        container: ext,
        bitrateKbps: kbps,
        approxBytes: estimateBytes(format, duration),
        recommended: false,
        filename: sanitizeFilename(`${title}.${ext}`, ext),
        needsMerge: false,
      }
    })

  // Si no hay formatos con pista de video (por ejemplo, un audio directo),
  // se ofrece el enlace tal cual.
  if (formats.length === 0 && audio.length === 0 && data.url) {
    const ext = String(data.ext || 'mp4').toLowerCase()
    formats.push({
      id: String(data.format_id || 'best'),
      kind: ext === 'mp3' || ext === 'm4a' || ext === 'opus' || ext === 'ogg' ? 'audio' : 'video',
      label: 'Original',
      detail: ext.toUpperCase(),
      container: ext,
      bitrateKbps: 0,
      approxBytes: estimateBytes(data, duration),
      recommended: true,
      filename: sanitizeFilename(`${title}.${ext}`, ext),
      needsMerge: false,
    })
  }

  const all = [...formats, ...audio]
  const recommended =
    formats.find((item) => item.height <= 1080) ?? formats[0] ?? audio[0] ?? null
  if (recommended) recommended.recommended = true

  return all
}

export async function analyzeWithYtdlp(target) {
  const tools = await getTools()

  let stdout

  try {
    ;({ stdout } = await execFileAsync(
      tools.ytdlp,
      [
        '-J',
        '--no-warnings',
        '--no-playlist',
        '--playlist-items',
        '1',
        '--socket-timeout',
        '25',
        target.href,
      ],
      { timeout: 90000, maxBuffer: 64 * 1024 * 1024, windowsHide: true },
    ))
  } catch (error) {
    throw mapError(error)
  }

  let data

  try {
    data = JSON.parse(stdout)
  } catch {
    throw new AppError(502, 'upstream_error', 'yt-dlp ha devuelto una respuesta inesperada.')
  }

  if (Array.isArray(data.entries)) {
    data = data.entries.find(Boolean)
    if (!data) throw new AppError(404, 'not_found', 'La lista de reproducción está vacía.')
  }

  const title = String(data.title || data.fulltitle || 'Contenido sin título').trim()
  const duration = Math.round(Number(data.duration) || 0)
  const webpage = String(data.webpage_url || data.original_url || target.href)
  let domain = target.hostname.replace(/^www\./, '')

  try {
    domain = new URL(webpage).hostname.replace(/^www\./, '')
  } catch {
    /* host de entrada */
  }

  const formats = buildFormats(data, title, duration, Boolean(tools.ffmpeg))

  if (formats.length === 0) {
    throw new AppError(415, 'unsupported_type', 'No se han encontrado formatos descargables en ese enlace.')
  }

  const extractor = String(data.extractor_key || data.extractor || domain)

  return {
    id: `y${createHash('sha256').update(webpage).digest('hex').slice(0, 16)}`,
    url: webpage,
    title,
    subtitle: `${extractor} · ${domain}`,
    source: sourceFrom(extractor, domain),
    domain,
    durationSeconds: duration,
    thumbnail: pickThumbnail(data),
    demo: false,
    provider: 'ytdlp',
    formats,
  }
}

function findOutputFile(dir) {
  const files = readdirSync(dir)
    .filter((name) => !name.endsWith('.part') && !name.endsWith('.ytdl'))
    .map((name) => join(dir, name))
    .filter((file) => {
      try {
        return statSync(file).isFile()
      } catch {
        return false
      }
    })

  if (files.length === 0) return null

  return files.sort((a, b) => statSync(b).size - statSync(a).size)[0]
}

function buildArgs({ url, selector, dir, ffmpeg, merge }) {
  const args = [
    '--no-playlist',
    '--no-warnings',
    '--newline',
    '--no-mtime',
    '--socket-timeout',
    '25',
    '-f',
    selector,
    '-o',
    join(dir, 'media.%(ext)s'),
  ]

  if (merge) {
    args.push('--merge-output-format', 'mp4/mkv')
  }

  if (ffmpeg) {
    args.push('--ffmpeg-location', dirname(ffmpeg))
  }

  args.push(url)

  return args
}

/**
 * Descarga con yt-dlp a un archivo temporal y lo sirve al navegador.
 * El proceso es local: no hay proxy público ni límites de servicio.
 */
export async function streamYtdlpDownload(payload, req, res) {
  const formatId = String(payload.y || '')

  if (!/^[A-Za-z0-9_.+\-]{1,80}$/.test(formatId)) {
    throw new AppError(400, 'invalid_format', 'El formato de descarga no es válido.')
  }

  const tools = await getTools()
  const kind = payload.k === 'audio' ? 'audio' : 'video'
  const merge = payload.m === 1 && kind === 'video'

  if (merge && !tools.ffmpeg) {
    throw new AppError(503, 'ffmpeg_missing', 'Falta ffmpeg para unir el vídeo y el audio.')
  }

  // Al unir, se prefiere audio M4A: permite MP4 con vídeo H.264/H.265 y evita
  // el MKV forzado por el audio Opus. Si no existe, se usa el mejor disponible.
  const selector = formatId.includes('+')
    ? formatId
    : kind === 'audio'
      ? `${formatId}/bestaudio`
      : merge
        ? `${formatId}+bestaudio[ext=m4a]/${formatId}+bestaudio/${formatId}`
        : formatId

  const dir = join(tmpdir(), `dondownload-${randomUUID()}`)
  mkdirSync(dir, { recursive: true })

  let child = null
  let aborted = false

  const cleanup = () => {
    try {
      rmSync(dir, { recursive: true, force: true })
    } catch {
      /* noop */
    }
  }

  const abort = () => {
    aborted = true
    if (child && child.exitCode === null) child.kill('SIGKILL')
  }

  req.on('aborted', abort)
  res.on('close', () => {
    if (!res.writableEnded) abort()
  })

  try {
    await new Promise((resolve, reject) => {
      child = spawn(tools.ytdlp, buildArgs({ url: payload.u, selector, dir, ffmpeg: tools.ffmpeg, merge }), {
        windowsHide: true,
      })

      let stderr = ''
      let lastLog = 0

      const onData = (chunk) => {
        const text = String(chunk)
        stderr = (stderr + text).slice(-4000)

        const match = text.match(/\[download\]\s+(\d+(?:\.\d+)?)%/)
        const now = Date.now()

        if (match && now - lastLog > 3000) {
          lastLog = now
          console.log(`[ytdlp] ${match[1]}% ${new URL(payload.u).hostname}`)
        }
      }

      child.stdout.on('data', onData)
      child.stderr.on('data', onData)

      child.on('error', (error) => reject(new AppError(502, 'upstream_error', error.message)))
      child.on('exit', (code) => {
        if (aborted) return reject(new AppError(499, 'cancelled', 'Descarga cancelada.'))
        if (code === 0) return resolve()

        const detail = stderr
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(-4)
          .join(' | ')

        if (detail) console.error('[ytdlp]', detail)
        reject(mapError({ stderr, message: `yt-dlp exited with code ${code}` }))
      })
    })

    if (aborted) throw new AppError(499, 'cancelled', 'Descarga cancelada.')

    const file = findOutputFile(dir)

    if (!file) {
      throw new AppError(502, 'upstream_error', 'yt-dlp no ha generado ningún archivo.')
    }

    const ext = basename(file).split('.').pop().toLowerCase()
    const stem = String(payload.f || basename(file)).replace(/\.[a-z0-9]{2,5}$/i, '')
    const filename = sanitizeFilename(`${stem}.${ext}`, ext)
    const size = statSync(file).size

    res.status(200)
    res.set('Content-Type', CONTENT_TYPES[ext] || 'application/octet-stream')
    res.set('Content-Length', String(size))
    res.set('Content-Disposition', contentDisposition(filename))
    res.set('Cache-Control', 'private, no-store')

    if (req.method === 'HEAD') {
      res.end()
      return
    }

    await new Promise((resolve, reject) => {
      const stream = createReadStream(file)
      stream.on('error', reject)
      res.on('finish', resolve)
      res.on('close', () => {
        stream.destroy()
        resolve()
      })
      stream.pipe(res)
    })
  } finally {
    req.off('aborted', abort)
    cleanup()
  }
}
