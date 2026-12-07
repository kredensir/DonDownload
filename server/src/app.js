import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { Readable } from 'node:stream'
import { config } from './config.js'
import { AppError, assertAllowedUrl, safeFetch } from './security.js'
import { resolveMedia } from './providers/index.js'
import { signDownload, verifyDownload } from './downloads.js'
import { contentDisposition, isMediaType } from './media.js'

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next)

function originAllowed(origin) {
  if (!origin) return true
  return config.allowedOrigins.includes(origin.replace(/\/+$/, '').toLowerCase())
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
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'rate_limit', message: 'Demasiadas solicitudes. Inténtalo más tarde.' } },
})

const downloadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'rate_limit', message: 'Demasiadas solicitudes. Inténtalo más tarde.' } },
})

const fileLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 240,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'rate_limit', message: 'Demasiadas descargas. Inténtalo más tarde.' } },
})

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.disable('x-powered-by')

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

  app.get('/', (req, res) => {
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
      allowedHosts: config.allowedHosts,
      time: new Date().toISOString(),
    })
  })

  app.post(
    '/v1/analyze',
    analyzeLimiter,
    asyncHandler(async (req, res) => {
      assertConfigured()
      const target = await assertAllowedUrl(readUrl(req.body))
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
      const target = await assertAllowedUrl(readUrl(req.body))
      const media = await resolveMedia(target)
      const format =
        media.formats.find((item) => item.id === req.body?.formatId) ?? media.formats[0]

      if (!format?.filename) {
        throw new AppError(422, 'unsupported', 'No hay ningún formato descargable para ese enlace.')
      }

      const token = signDownload({ url: target.href, filename: format.filename })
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
