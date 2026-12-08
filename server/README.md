# DonDownload API

Backend de referencia para **DonDownload**, pensado para desplegarse en **Render** y compatible con el contrato que ya consume el frontend (`/v1/analyze`, `/v1/download`, `/v1/file`).

Es un servicio **Express** que:

- Valida enlaces (esquema, puerto, credenciales, lista de hosts permitidos y resolución a IP pública).
- Resuelve **archivos directos** de audio/video servidos públicamente (`mp4`, `webm`, `mov`, `mkv`, `mp3`, `m4a`, `ogg`, `wav`, `flac`…).
- Firma enlaces de descarga con **HMAC**, caducidad corta y proxy con soporte de `Range` (streaming y reanudación).

> **Alcance deliberado:** no extrae contenido de plataformas (YouTube, TikTok, Instagram…), no elude DRM ni accede a contenido privado o de pago. Para procesar esas fuentes necesitas una **API con licencia** o autorización expresa; el punto de extensión está en `src/providers/index.js`.

---

## Arranque local

Requisitos: Node 20.6 o superior (usa `--env-file`).

```bash
cd server
npm install
cp .env.example .env      # en Windows: Copy-Item .env.example .env
npm run dev               # http://localhost:8787
```

Genera un secreto real para `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Comprueba que responde:

```bash
curl http://localhost:8787/health
```

### Pruebas de humo

Con el servidor en marcha:

```bash
npm run test:local
```

Cubre `health`, CORS, análisis, descarga, `Range`, rechazo de IP privada/localhost, host no permitido, esquema inválido, credenciales en la URL, contenido no multimedia, token inválido y caducado, origen no permitido, body grande y JSON malformado. Necesita acceso a `samplelib.com` y `test-videos.co.uk`.

---

## Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `ALLOWED_HOSTS` | **Sí** (modo servicio) | Dominios permitidos, separados por comas. Admite `*.midominio.com`. Es la barrera anti-SSRF principal. |
| `DOWNLOAD_SECRET` | Sí en producción | Secreto HMAC para firmar los enlaces de descarga. En Render se genera solo. Si falta, se usa uno temporal por proceso. |
| `ALLOWED_ORIGINS` | Recomendada | Orígenes del frontend con CORS, sin barra final. Sin ella, cualquier origen puede llamar a la API (útil en local, no en producción). |
| `PUBLIC_BASE_URL` | Recomendada | URL pública del servicio; se usa para construir el enlace de `/v1/file`. Si falta, se deduce de la petición. |
| `PORT` | No | Puerto de escucha (Render lo inyecta). Por defecto `8787`. |
| `TOKEN_TTL_SECONDS` | No | Caducidad del enlace de descarga. Por defecto `600`. |
| `MAX_FILE_BYTES` | No | Tamaño máximo aceptado. Por defecto 4 GB. |
| `UPSTREAM_TIMEOUT_MS` | No | Timeout de las peticiones al origen. Por defecto `15000`. |
| `LOCAL_MODE` | No | `true` activa el modo local: yt-dlp, guard de loopback y servido del frontend desde `dist/`. |
| `YTDLP_PATH` | No | Ruta a `yt-dlp.exe`. Si falta se busca en `.tools/` y en el `PATH`. |
| `FFMPEG_PATH` | No | Ruta a `ffmpeg.exe`. Si falta se busca en `.tools/ffmpeg/` y en el `PATH`. |

Si `ALLOWED_HOSTS` está vacío (y `LOCAL_MODE` no está activo), el servicio arranca igualmente: `/health` responde `configured: false` y los endpoints devuelven `503 not_configured`. En modo local no se necesita `ALLOWED_HOSTS`.

---

## Endpoints

### `GET /health`

```json
{ "ok": true, "service": "dondownload-api", "time": "2026-12-07T20:18:39.557Z" }
```

Render lo usa como health check. También sirve para el *warm-up* que hace el frontend al cargar.

### `POST /v1/analyze`

```json
{ "url": "https://samplelib.com/mp4/sample-5s.mp4" }
```

Respuesta:

```json
{
  "id": "f3a1…",
  "url": "https://samplelib.com/mp4/sample-5s.mp4",
  "title": "Sample 5s",
  "subtitle": "Archivo directo · samplelib.com",
  "source": { "id": "direct", "name": "Samplelib", "color": "#007aff" },
  "domain": "samplelib.com",
  "durationSeconds": 0,
  "thumbnail": null,
  "demo": false,
  "formats": [
    {
      "id": "original",
      "kind": "video",
      "label": "Original",
      "detail": "MP4 · Video",
      "container": "mp4",
      "bitrateKbps": 0,
      "approxBytes": 2848208,
      "recommended": true,
      "filename": "sample-5s.mp4"
    }
  ]
}
```

### `POST /v1/download`

```json
{ "mediaId": "f3a1…", "formatId": "original", "url": "https://samplelib.com/mp4/sample-5s.mp4" }
```

```json
{
  "url": "https://<servicio>/v1/file?t=…",
  "filename": "sample-5s.mp4",
  "expiresIn": 600
}
```

### `GET /v1/file?t=…`

Verifica la firma y la caducidad, valida de nuevo la URL y hace **streaming** del origen. Devuelve `Content-Disposition: attachment` con nombre UTF-8, `Accept-Ranges: bytes` y propaga `Content-Range` para las peticiones `Range`.

### Errores

Formato uniforme:

```json
{ "error": { "code": "host_not_allowed", "message": "Ese dominio no está autorizado en este servicio." } }
```

| Código HTTP | `code` | Cuándo |
| --- | --- | --- |
| `400` | `invalid_url`, `invalid_body` | Enlace o cuerpo inválidos. |
| `403` | `host_not_allowed`, `restricted`, `origin_not_allowed` | Host fuera de la lista, origen protegido o CORS no permitido. |
| `404` | `not_found` | Archivo inexistente o ruta desconocida. |
| `410` | `expired_token` | Enlace de descarga caducado. |
| `413` | `payload_too_large`, `file_too_large` | Body grande o archivo por encima del límite. |
| `415` | `unsupported_type` | El enlace no devuelve audio/video. |
| `429` | `rate_limit` | Límite de solicitudes por IP. |
| `502/504` | `upstream_error`, `timeout` | Fallo del origen. |

---

## Despliegue en Render

### Opción A — Blueprint (recomendado)

El repositorio incluye `render.yaml` en la raíz.

1. Sube el proyecto a GitHub o GitLab.
2. En Render: **New → Blueprint** y elige el repositorio.
3. Completa las variables con `sync: false`:
   - `ALLOWED_ORIGINS`: `https://dondownload.com,https://www.dondownload.com`
   - `ALLOWED_HOSTS`: los dominios reales que vayas a servir.
   - `PUBLIC_BASE_URL`: la URL que Render asigne, p. ej. `https://dondownload-api.onrender.com`.
4. `DOWNLOAD_SECRET` se genera automáticamente.
5. Deploy. El health check es `/health`.

### Opción B — Servicio manual

- **Runtime**: Node
- **Root Directory**: `server`
- **Build Command**: `npm ci --omit=dev`
- **Start Command**: `npm start`
- **Health Check Path**: `/health`

### Después del despliegue

1. Copia la URL pública del servicio y configúrala en el frontend:
   ```bash
   VITE_API_BASE_URL=https://dondownload-api.onrender.com
   ```
2. Añade **esa** URL a la CSP del frontend (`public/_headers`, directiva `connect-src`) si usas Netlify o Cloudflare Pages.
3. Añade el dominio del frontend a `ALLOWED_ORIGINS`.
4. Añade a `ALLOWED_HOSTS` cada CDN o dominio desde el que sirvas contenido.

### Nota sobre Render Free

La instancia gratuita **se suspende por inactividad** y tarda decenas de segundos en despertar. Mitigaciones ya incluidas:

- El frontend llama a `GET /health` al cargar (`prepareResolver()`), antes de que el usuario pegue un enlace.
- El cliente usa un timeout de 30 s y muestra un mensaje claro si aun así no llega.

Si el tráfico es constante, considera el plan de pago o un *cron* externo que haga ping cada pocos minutos (respeta las condiciones de Render).

---

## Seguridad

- **SSRF**: lista blanca de hosts, resolución DNS y rechazo de rangos privados/loopback/link-local, puertos no estándar y credenciales en la URL. Las redirecciones se siguen manualmente y **cada salto se revalida** (máx. 3).
- **Firma**: HMAC-SHA256 con comparación en tiempo constante y caducidad. La URL original no se expone en el enlace público.
- **Límites**: rate limiting por IP en análisis, descarga y fichero; body JSON de 8 KB; tamaño máximo de archivo configurable.
- **Cabeceras**: `helmet`, `x-powered-by` desactivado, CORS con lista explícita de orígenes.
- **Privacidad**: no se persisten enlaces ni archivos; los logs se limitan a errores del servidor.

Revisa `ALLOWED_HOSTS` con criterio: cualquier dominio que añadas amplía la superficie del proxy.

---

## Estructura

```
server/
  src/
    index.js            Arranque y cierre ordenado
    app.js              Rutas, CORS, límites, streaming y errores
    config.js           Lectura y validación de variables de entorno
    security.js         Lista de hosts, anti-SSRF y safeFetch con redirects
    media.js            MIME, extensiones, nombres y Content-Disposition
    downloads.js        Tokens HMAC de descarga
    providers/
      index.js          Punto de extensión
      directFile.js     Análisis de archivos directos
  test-local.mjs        Pruebas de humo contra el servidor local
```

---

## Ampliar con un proveedor autorizado

`src/providers/index.js` decide qué proveedor resuelve cada URL:

```js
import { analyzeDirectFile } from './directFile.js'
import { analyzeLicensedApi } from './licensedApi.js'

export async function resolveMedia(target) {
  if (await analyzeLicensedApi.supports(target)) {
    return analyzeLicensedApi.analyze(target)
  }
  return analyzeDirectFile(target)
}
```

El proveedor debe devolver el mismo objeto que ves en `/v1/analyze`, incluyendo `filename` en cada formato para poder firmar la descarga. Añade el dominio del proveedor a `ALLOWED_HOSTS` solo si el servidor debe descargar de él.

No añadas scraping de plataformas ni elusión de protecciones: incumple sus términos, rompe la ley en muchos países y convierte a DonDownload en un objetivo claro para reclamaciones.
