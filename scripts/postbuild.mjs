/**
 * Post-build: genera una copia de index.html por ruta con sus metadatos
 * propios (título, description, canonical y Open Graph).
 *
 * Así los rastreadores y las previsualizaciones sociales reciben la
 * información correcta sin ejecutar JavaScript. El contenido sigue siendo
 * una SPA; para indexación sin JS, añade un paso de prerender.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const SITE_URL = 'https://dondownload.com'
const SITE_NAME = 'DonDownload'

const pages = [
  {
    path: '/como-funciona',
    title: 'Cómo funciona',
    description:
      'Así funciona DonDownload: pega un enlace, compara las calidades disponibles y descarga el archivo que elijas en MP4 o MP3. Sin registro.',
  },
  {
    path: '/faq',
    title: 'Preguntas frecuentes',
    description:
      'Resolvemos las dudas más habituales sobre DonDownload: calidades, formatos, privacidad, contenido permitido y retirada de enlaces.',
  },
  {
    path: '/contacto',
    title: 'Contacto',
    description:
      'Contacta con el equipo de DonDownload para soporte técnico, consultas legales, privacidad o retirada de contenido.',
  },
  {
    path: '/legal/terminos',
    title: 'Términos de uso',
    description:
      'Condiciones de uso de DonDownload: contenido permitido, conductas prohibidas, propiedad intelectual, garantías y responsabilidad.',
  },
  {
    path: '/legal/privacidad',
    title: 'Política de privacidad',
    description:
      'Cómo trata DonDownload los datos personales: qué recogemos, con qué finalidad, cuánto tiempo lo conservamos y cómo ejercer tus derechos.',
  },
  {
    path: '/legal/cookies',
    title: 'Política de cookies',
    description:
      'Detalle de las cookies y del almacenamiento local que utiliza DonDownload, su finalidad y cómo puedes gestionarlas o retirar tu consentimiento.',
  },
  {
    path: '/legal/dmca',
    title: 'Copyright y retirada de contenido',
    description:
      'Procedimiento de notificación y retirada de contenido de DonDownload para titulares de derechos, con requisitos, plazos y contra-notificación.',
  },
]

const template = await readFile(join('dist', 'index.html'), 'utf8')

const escapeAttr = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function setMeta(html, attribute, key, content) {
  const pattern = new RegExp(`(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`)
  if (!pattern.test(html)) {
    throw new Error(`No se ha encontrado la meta ${attribute}="${key}" en dist/index.html`)
  }
  return html.replace(pattern, `$1${escapeAttr(content)}$2`)
}

for (const page of pages) {
  const fullTitle = `${page.title} · ${SITE_NAME}`
  const canonical = `${SITE_URL}${page.path}`

  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(fullTitle)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonical}$2`)

  html = setMeta(html, 'name', 'description', page.description)
  html = setMeta(html, 'property', 'og:title', fullTitle)
  html = setMeta(html, 'property', 'og:description', page.description)
  html = setMeta(html, 'property', 'og:url', canonical)
  html = setMeta(html, 'name', 'twitter:title', fullTitle)
  html = setMeta(html, 'name', 'twitter:description', page.description)

  const target = join('dist', page.path, 'index.html')
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html, 'utf8')
}

console.log(`✓ Metadatos generados para ${pages.length} rutas`)
