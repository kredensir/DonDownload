# DonDownload

Web para analizar enlaces de video y audio, comparar las calidades disponibles y descargar el archivo elegido. Construida con **Vue 3 + Vite**, diseño responsive inspirado en el flat design de iOS, SEO técnico y capa legal completa.

> **Dos modos de uso:**
>
> - **Sitio público** (Vercel + Render): resuelve **archivos directos públicos** de audio y video de hosts autorizados. No extrae contenido de plataformas ni elude DRM. Es el modo que se publica.
> - **Modo local** (`npm run local`): herramienta personal que corre solo en tu PC (`127.0.0.1`) y usa **yt-dlp + ffmpeg** para resolver enlaces de plataformas con streams no cifrados. No se despliega ni se expone a internet. No incluye DRM.
>
> El backend de referencia sigue estando en `server/`, con el punto de extensión en `server/src/providers/index.js`.

---

## Modo local (uso personal)

Convierte DonDownload en una herramienta de escritorio: el backend sirve también el frontend compilado, de modo que todo funciona en un único origen `http://127.0.0.1:8787`. El servidor rechaza cualquier petición que no venga de loopback.

### Requisitos

- **Node 20+**.
- **yt-dlp** en `.tools/yt-dlp.exe` ([releases](https://github.com/yt-dlp/yt-dlp/releases)).
- **ffmpeg** en `.tools/ffmpeg/<versión>/bin/ffmpeg.exe` (builds de [BtbN](https://github.com/BtbN/FFmpeg-Builds/releases)). Sin ffmpeg no se pueden unir pistas de vídeo y audio.

`.tools/` está en `.gitignore`: los binarios no se suben al repositorio.

### Arrancar

```bash
npm install
npm run local
```

El script compila el frontend con `VITE_API_BASE_URL=self`, arranca el servidor en modo `LOCAL_MODE`, espera a `/health` y abre el navegador. Para cambiar el puerto: `PORT=9000 npm run local` (PowerShell: `$env:PORT=9000; npm run local`).

También puedes usar rutas explícitas:

```bash
YTDLP_PATH=C:\ruta\yt-dlp.exe FFMPEG_PATH=C:\ruta\ffmpeg.exe npm run local
```

### Qué hace y qué no

- Analiza el enlace con `yt-dlp -J`, muestra las calidades reales y descarga a un archivo temporal que luego sirve al navegador.
- Prefiere audio M4A al unir: vídeo H.264/H.265 sale en **MP4**; VP9/AV1 (o audio Opus) sale en **MKV**.
- **No** descarga contenido protegido con DRM (Netflix, Disney+, Prime Video, Spotify…).
- **No** accede a contenido privado, de pago o que requiera iniciar sesión.
- Las plataformas cambian a menudo: si algo deja de funcionar, actualiza `yt-dlp.exe`.
- Los archivos grandes tardan en descargarse y unirse; el proceso usa espacio temporal en `%TEMP%`.
- El uso que hagas del contenido y los términos de cada plataforma son tu responsabilidad.

---


## Puesta en marcha

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
npm run preview  # sirve dist/ en http://localhost:4173
```

Requiere Node 20 o superior.

### Variables de entorno

Copia `.env.example` a `.env`:

```bash
VITE_API_BASE_URL=          # vacío = modo demo con datos de ejemplo
VITE_CONTACT_ENDPOINT=      # opcional; si falta, el formulario usa mailto
```

---

## Modo demo vs. modo API

Sin `VITE_API_BASE_URL`, la app usa `src/services/resolver/demoResolver.js`: genera calidades plausibles y deterministas a partir del enlace, sin contactar con ninguna plataforma. La descarga produce un manifiesto JSON de ejemplo, y la interfaz lo indica con el aviso «Modo demo».

Con la variable configurada, se usa `src/services/resolver/apiResolver.js`.

### Contrato de la API

`POST {VITE_API_BASE_URL}/v1/analyze`

```json
{ "url": "https://ejemplo.com/video" }
```

Respuesta esperada:

```json
{
  "id": "abc123",
  "title": "Título del contenido",
  "subtitle": "Canal o autor",
  "domain": "ejemplo.com",
  "durationSeconds": 342,
  "thumbnail": "https://cdn.ejemplo.com/thumb.jpg",
  "source": { "id": "vimeo", "name": "Vimeo", "color": "#1ab7ea" },
  "formats": [
    {
      "id": "1080",
      "kind": "video",
      "label": "1080p",
      "detail": "Full HD · H.264 · 30 fps",
      "container": "mp4",
      "height": 1080,
      "bitrateKbps": 4500,
      "approxBytes": 192000000,
      "recommended": true
    }
  ]
}
```

`POST {VITE_API_BASE_URL}/v1/download`

```json
{ "mediaId": "abc123", "formatId": "1080", "url": "https://ejemplo.com/video" }
```

Respuesta esperada:

```json
{ "url": "https://cdn.dondownload.com/tmp/abc123-1080.mp4", "filename": "video-1080p.mp4" }
```

Errores: `400/422` enlace inválido, `403/451` contenido restringido, `404` fuente no soportada, `413` archivo o body demasiado grande, `415` el enlace no es audio/video, `429` límite de uso, `5xx` no disponible. El cliente traduce esos códigos a mensajes de usuario.

### Responsabilidades del backend

- Validar y normalizar la URL (bloqueo de SSRF, esquemas permitidos, hosts internos).
- Aplicar lista de fuentes autorizadas y lista de bloqueo.
- Rechazar contenido privado, de pago o protegido con DRM.
- Limitar peticiones por IP y por sesión, y registrar solo lo imprescindible.
- Servir los archivos con URLs firmadas y caducidad corta; no alojar contenido de terceros de forma permanente.
- Respetar los términos de cada plataforma y las licencias del contenido.

Todo esto está implementado en `server/` (ver [`server/README.md`](server/README.md)).

---

## Backend en Render

El directorio `server/` contiene una API Express lista para Render:

- `POST /v1/analyze` resuelve archivos directos públicos (HEAD/Range, tipo MIME, tamaño y nombre).
- `POST /v1/download` devuelve un enlace firmado con HMAC y caducidad corta.
- `GET /v1/file?t=…` hace streaming del origen, con soporte de `Range`.
- Lista blanca de hosts, anti-SSRF con resolución DNS, redirecciones revalidadas, CORS, rate limiting y `helmet`.

### Probarlo en local

```bash
cd server
npm install
Copy-Item .env.example .env    # ajusta ALLOWED_HOSTS y DOWNLOAD_SECRET
npm run dev                    # http://localhost:8787
npm run test:local             # 19 pruebas de humo
```

Después, en la raíz, crea `.env` con:

```bash
VITE_API_BASE_URL=http://localhost:8787
```

y arranca el frontend con `npm run dev`.

### Desplegarlo

El repositorio incluye `render.yaml` (Blueprint) con `rootDir: server`, health check en `/health` y `DOWNLOAD_SECRET` generado automáticamente:

1. Sube el repo a GitHub/GitLab.
2. Render → **New → Blueprint** → selecciona el repo.
3. Rellena `ALLOWED_ORIGINS` (dominios del frontend), `ALLOWED_HOSTS` (dominios de los que servirás archivos) y `PUBLIC_BASE_URL` (la URL del servicio en Render).
4. Deploy.
5. En el hosting del frontend, define `VITE_API_BASE_URL` con esa URL y vuelve a construir.

Guía completa, variables, endpoints y notas de seguridad: [`server/README.md`](server/README.md).

> **Render Free** suspende la instancia por inactividad. El frontend hace un `GET /health` al cargar (`prepareResolver()`), espera hasta 60 s en el primer análisis y muestra un mensaje claro si el servicio aún no ha despertado.

---

## Estructura

```
public/                SEO, manifest, iconos, cabeceras y fallback SPA
scripts/               Metadatos por ruta tras el build y arranque local (local.mjs)
server/                API Express para Render (ver server/README.md)
.tools/                yt-dlp y ffmpeg locales (no versionados)
src/
  components/          Header, footer, formularios, selector de calidades…
  composables/         SEO, tema, toasts y flujo de descarga
  config/              Marca, contacto y fuentes reconocidas
  router/              Rutas, scroll y foco accesible
  services/resolver/   Contrato, cliente API y modo demo
  styles/              Tokens de diseño y estilos base
  utils/               Validación de URLs y formato de datos
  views/               Inicio, cómo funciona, FAQ, contacto y legales
render.yaml            Blueprint de Render para el backend
```

### Rutas

| Ruta | Contenido |
| --- | --- |
| `/` | Analizador y selector de calidades |
| `/como-funciona` | Guía de uso, formatos y límites |
| `/faq` | Preguntas frecuentes (con `FAQPage` schema) |
| `/contacto` | Canales y formulario |
| `/legal/terminos` | Términos de uso |
| `/legal/privacidad` | Política de privacidad |
| `/legal/cookies` | Política de cookies |
| `/legal/dmca` | Copyright y retirada de contenido |

---

## Diseño

- **Tokens** en `src/styles/tokens.css`: superficies planas, un acento azul, radios amplios, tipografía del sistema y modo claro/oscuro.
- **Componentes iOS**: control segmentado para video/audio, filas de selección tipo lista, sheets y transiciones suaves.
- **Responsive**: móvil primero en el flujo de descarga, con objetivos táctiles de 44 px o más.
- **Accesibilidad**: navegación por teclado, `aria-live` en resultados y avisos, foco visible, enlace de salto, respeto a `prefers-reduced-motion` y contraste revisado.
- **Rendimiento**: sin fuentes externas, rutas legales en lazy load y CSS dividido por componente.

---

## SEO

- Títulos, descripciones, canonical, Open Graph y Twitter Cards por ruta (`useSeo`).
- `scripts/postbuild.mjs` genera una copia de `index.html` por ruta con sus metadatos propios, de modo que los rastreadores y las previsualizaciones sociales no dependan de JavaScript.
- Datos estructurados: `WebSite` en el HTML inicial, `WebApplication` en inicio y `FAQPage` en preguntas frecuentes.
- `robots.txt`, `sitemap.xml`, `site.webmanifest` e imagen social 1200×630.
- HTML semántico, jerarquía de encabezados correcta y contenido textual real en cada página.

El contenido se renderiza en cliente. Google ejecuta JavaScript, pero si necesitas indexación sin JS (por ejemplo, para otros rastreadores) añade un paso de prerender tipo `vite-ssg` o un servicio de rendering.

Antes de lanzar: sustituye el dominio en `index.html`, `public/robots.txt`, `public/sitemap.xml` y `src/config/site.js`, y verifica la propiedad en Search Console.

---

## Cumplimiento y legal

La web incluye una capa de cumplimiento deliberadamente visible:

- Aviso de uso permitido junto al buscador y en el pie.
- **Confirmación de derechos obligatoria** antes de habilitar cada descarga.
- Términos de uso con conductas prohibidas, propiedad intelectual, garantías y responsabilidad.
- Política de privacidad con bases jurídicas, conservación y derechos.
- Política de cookies con consentimiento y almacenamiento mínimo.
- Procedimiento de copyright/retirada con requisitos, plazos, contra-notificación y política de reincidencia.
- Registro de fuentes centralizado en `src/config/sources.js`: activa solo las que puedas usar legalmente.

### Antes de publicar — lista de verificación

1. Revisa los textos legales con asesoría jurídica en tu jurisdicción y completa los datos del prestador (denominación, NIF, domicilio, registro) que exija la normativa aplicable.
2. Configura correos reales en el dominio (`soporte@`, `legal@`, `dmca@`, `privacidad@`).
3. Sustituye la imagen social y los iconos si cambias la marca.
4. Ajusta `Content-Security-Policy` en `public/_headers` al dominio real de la API (`connect-src` debe incluir la URL de Render).
5. Añade analítica solo tras el consentimiento (el aviso ya está implementado).
6. Revisa los límites de uso del backend (`ALLOWED_HOSTS`, rate limiting, `MAX_FILE_BYTES`) y activa la monitorización.
7. Comprueba que cada fuente listada cumple sus términos y cuenta con autorización.
8. Publica un canal de contacto de retirada que responda de verdad: es la mejor defensa frente a reclamaciones.

> Los textos incluidos son plantillas técnicas y no constituyen asesoramiento jurídico.

---

## Despliegue

### Frontend (sitio estático)

Cualquier hosting estático sirve. `dist/` debe publicarse con fallback a `index.html` para las rutas del router:

- **Netlify / Cloudflare Pages**: `public/_redirects` ya incluye la regla.
- **Nginx**: `try_files $uri $uri/ /index.html;`
- **Vercel**: rewrite de `/(.*)` a `/index.html`.

El build genera `dist/<ruta>/index.html` para las páginas conocidas (con sus metadatos). El fallback solo se usa en rutas no generadas o inexistentes.

Las cabeceras de seguridad están en `public/_headers` (Netlify/Cloudflare). Antes de publicar, cambia `connect-src https://api.dondownload.com` por el dominio real del backend en Render y añade tu dominio si no es `dondownload.com`.

### Backend (Render)

Blueprint incluido en `render.yaml`. Pasos y variables en [`server/README.md`](server/README.md).

Orden recomendado: desplegar primero el backend, copiar su URL, configurar `VITE_API_BASE_URL` en el frontend, añadir el dominio del frontend a `ALLOWED_ORIGINS` y reconstruir el sitio.
