import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { AppError, assertAllowedUrl, assertFetchableUrl, safeFetch } from './security.js'
import { resolveMedia } from './providers/index.js'
import { streamYtdlpDownload } from './providers/ytdlp.js'
import { signDownload, verifyDownload } from './downloads.js'
import { contentDisposition, isMediaType } from './media.js'

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next)

function originAllowed(origin) {
  if (!origin) return true

  const clean = origin.replace(/\/+$/, '').toLowerCase()

  if (config.allowedOrigins.includes(clean)) return true

  // En modo local se acepta cualquier puerto de loopback.
  if (config.localMode) {
    return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(clean)
  }

  return false
}

function fileUpstreamError(status) {
  if (status === 404 || status === 410) {
    return new AppError(404, 'not_found', 'El archivo ya no está disponible.')
  }
  if (status === 401 || status === 403) {
    return new AppError(403, 'restricted', 'El archivo requiere autorización.')
  }
  return new AppError(502, 'upstream_error', 'El servidor de origen no ha respondido correctamente.')
}

function readUrl(body) {
  const url = body?.url
  if (typeof url !== 'string' || url.length === 0 || url.length > 2048) {
    throw new AppError(400, 'invalid_url', 'Falta el enlace o no es válido.')
  }
  return url
}

// En modo local se valida solo el protocolo y que el destino sea público
// (anti-SSRF); en modo servicio se aplica además la lista blanca de hosts.
function validateTarget(rawUrl) {
  return config.localMode ? assertFetchableUrl(rawUrl) : assertAllowedUrl(rawUrl)
}

function assertConfigured() {
  if (!config.configured) {
    throw new AppError(
      503,
      'not_configured',
      'El servicio no está configurado: falta ALLOWED_HOSTS en las variables de entorno.',
    )
  }
}

const analyzeLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: config.localMode ? 2000 : 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'rate_limit', message: 'Demasiadas solicitudes. Inténtalo más tarde.' } },
})

const downloadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: config.localMode ? 2000 : 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'rate_limit', message: 'Demasiadas solicitudes. Inténtalo más tarde.' } },
})

const fileLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: config.localMode ? 2000 : 240,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'rate_limit', message: 'Demasiadas descargas. Inténtalo más tarde.' } },
})

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  // Modo local: el servidor solo atiende desde el propio equipo. Esta barrera
  // evita que, por error, se exponga a la red local o a internet.
  if (config.localMode) {
    app.use((req, res, next) => {
      const address = req.socket.remoteAddress || ''
      const loopback =
        address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1'

      if (!loopback) {
        res.status(403).json({
          error: {
            code: 'local_only',
            message: 'Este servicio solo está disponible en el equipo donde se ejecuta.',
          },
        })
        return
      }

      next()
    })
  }

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )

  app.use(
    cors({
      origin(origin, callback) {
        if (originAllowed(origin)) return callback(null, true)
        callback(new AppError(403, 'origin_not_allowed', 'Origen no permitido.'))
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept', 'Range'],
      exposedHeaders: ['Content-Disposition', 'Content-Length', 'Content-Range', 'Accept-Ranges'],
      maxAge: 86400,
    }),
  )

  app.use(express.json({ limit: '8kb' }))

  app.get('/', (req, res, next) => {
    // En modo local la raíz sirve el frontend compilado, no la ficha de API.
    if (config.localMode) return next()

    res.json({
      name: 'DonDownload API',
      status: 'ok',
      endpoints: ['GET /health', 'POST /v1/analyze', 'POST /v1/download', 'GET /v1/file'],
    })
  })

  app.get('/health', (req, res) => {
    res.set('Cache-Control', 'no-store')
    res.json({
      ok: true,
      service: 'dondownload-api',
      configured: config.configured,
      local: config.localMode,
      allowedHosts: config.allowedHosts,
      time: new Date().toISOString(),
    })
  })

  app.post(
    '/v1/analyze',
    analyzeLimiter,
    asyncHandler(async (req, res) => {
      assertConfigured()
      const target = await validateTarget(readUrl(req.body))
      const media = await resolveMedia(target)

      res.set('Cache-Control', 'no-store')
      res.json(media)
    }),
  )

  app.post(
    '/v1/download',
    downloadLimiter,
    asyncHandler(async (req, res) => {
      assertConfigured()
      const target = await validateTarget(readUrl(req.body))
      const media = await resolveMedia(target)
      const format =
        media.formats.find((item) => item.id === req.body?.formatId) ?? media.formats[0]

      if (!format?.filename) {
        throw new AppError(422, 'unsupported', 'No hay ningún formato descargable para ese enlace.')
      }

      const token =
        media.provider === 'ytdlp'
          ? signDownload({
              url: target.href,
              filename: format.filename,
              y: format.id,
              k: format.kind,
              m: format.needsMerge ? 1 : 0,
            })
          : signDownload({ url: target.href, filename: format.filename })
      const base = config.publicBaseUrl || `${req.protocol}://${req.get('host')}`

      res.set('Cache-Control', 'no-store')
      res.json({
        url: `${base}/v1/file?t=${encodeURIComponent(token)}`,
        filename: format.filename,
        expiresIn: config.tokenTtlSeconds,
      })
    }),
  )

  app.get(
    '/v1/file',
    fileLimiter,
    asyncHandler(async (req, res) => {
      const payload = verifyDownload(req.query.t)

      if (payload.y) {
        const target = await assertFetchableUrl(payload.u)
        await streamYtdlpDownload({ ...payload, u: target.href }, req, res)
        return
      }

      const target = await assertAllowedUrl(payload.u)

      const upstream = await safeFetch(target.href, {
        timeoutMs: 0,
        headers: req.headers.range ? { Range: req.headers.range } : {},
      })

      if (!upstream.ok && upstream.status !== 206) {
        upstream.body?.cancel().catch(() => {})
        throw fileUpstreamError(upstream.status)
      }

      const type = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
      if (!isMediaType(type) && type !== 'application/octet-stream') {
        upstream.body?.cancel().catch(() => {})
        throw new AppError(415, 'unsupported_type', 'El origen no devuelve un archivo de audio o video.')
      }

      res.status(upstream.status === 206 ? 206 : 200)
      res.set('Content-Type', type || 'application/octet-stream')
      res.set('Content-Disposition', contentDisposition(payload.f))
      res.set('Accept-Ranges', 'bytes')
      res.set('Cache-Control', 'private, no-store')

      for (const header of ['content-length', 'content-range', 'last-modified', 'etag']) {
        const value = upstream.headers.get(header)
        if (value) res.set(header, value)
      }

      if (req.method === 'HEAD' || !upstream.body) {
        res.end()
        return
      }

      const stream = Readable.fromWeb(upstream.body)
      res.on('close', () => {
        if (!res.writableEnded) stream.destroy()
      })
      stream.on('error', () => res.destroy())
      stream.pipe(res)
    }),
  )

  // En modo local el propio backend sirve el frontend compilado, de modo que
  // todo funciona en http://127.0.0.1:8787 sin desplegar nada.
  if (config.localMode) {
    const distDir = fileURLToPath(new URL('../../dist/', import.meta.url))

    if (existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }))

      app.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        if (req.path === '/health' || req.path.startsWith('/v1/')) return next()
        res.sendFile(join(distDir, 'index.html'))
      })
    }
  }

  app.use((req, res) => {
    res.status(404).json({ error: { code: 'not_found', message: 'Ruta no encontrada.' } })
  })

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      res.destroy()
      return
    }

    // Errores del parser de JSON (body demasiado grande o JSON malformado).
    if (!(error instanceof AppError) && Number.isInteger(error.status) && error.status < 500) {
      const tooLarge = error.type === 'entity.too.large'
      res.status(error.status).json({
        error: {
          code: tooLarge ? 'payload_too_large' : 'invalid_body',
          message: tooLarge
            ? 'La solicitud es demasiado grande.'
            : 'El cuerpo de la solicitud no es JSON válido.',
        },
      })
      return
    }

    const status = error instanceof AppError ? error.status : 500
    if (status >= 500) console.error('[api]', error)

    res.status(status).json({
      error: {
        code: error instanceof AppError ? error.code : 'internal_error',
        message:
          status >= 500 && !(error instanceof AppError)
            ? 'Error interno del servicio.'
            : error.message,
      },
    })
  })

  return app
}
