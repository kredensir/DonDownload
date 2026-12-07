import { onUnmounted, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { site } from '@/config/site'

const JSON_LD_ID = 'dd-jsonld'

function setMeta(attribute, key, content) {
  if (!content) return
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setLink(rel, href) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`)
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

/**
 * Gestiona título, metadatos sociales, canonical y datos estructurados de la vista.
 *
 * @param {{
 *   title?: string,
 *   description?: string,
 *   path?: string,
 *   image?: string,
 *   type?: string,
 *   noindex?: boolean,
 *   jsonLd?: object | object[],
 * }} options
 */
export function useSeo(options = {}) {
  const route = useRoute()

  const fullTitle = options.title ? `${options.title} · ${site.name}` : site.defaultTitle

  watchEffect(() => {
    const description = options.description ?? site.description
    const path = options.path ?? route.path
    const canonical = `${site.url}${path === '/' ? '/' : path}`
    const image = options.image ?? site.ogImage

    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('name', 'robots', options.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')

    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', canonical)
    setMeta('property', 'og:type', options.type ?? 'website')
    setMeta('property', 'og:image', image)
    setMeta('property', 'og:locale', site.locale)

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', image)

    setLink('canonical', canonical)

    if (options.jsonLd) {
      let script = document.getElementById(JSON_LD_ID)
      if (!script) {
        script = document.createElement('script')
        script.id = JSON_LD_ID
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(options.jsonLd)
    }
  })

  onUnmounted(() => {
    document.getElementById(JSON_LD_ID)?.remove()
  })
}
