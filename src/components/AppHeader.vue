<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import { useTheme } from '@/composables/useTheme'

const { theme, toggleTheme } = useTheme()
const route = useRoute()
const router = useRouter()
const open = ref(false)

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/como-funciona', label: 'Cómo funciona' },
  { to: '/faq', label: 'Preguntas' },
  { to: '/legal/terminos', label: 'Legal' },
  { to: '/contacto', label: 'Contacto' },
]

function isActive(to) {
  if (to === '/') return route.path === '/'
  if (to === '/legal/terminos') return route.path.startsWith('/legal')
  return route.path.startsWith(to)
}

function onKeydown(event) {
  if (event.key === 'Escape') open.value = false
}

function goAnalyze() {
  open.value = false
  if (route.path === '/') {
    document.getElementById('analizar')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => {
      document.getElementById('media-url')?.focus({ preventScroll: true })
    }, 380)
    return
  }
  router.push('/')
}

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)

watch(open, (value) => {
  document.documentElement.style.overflow = value ? 'hidden' : ''
})

onMounted(() => window.addEventListener('keydown', onKeydown))

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand" aria-label="DonDownload, ir al inicio">
        <span class="brand__mark"><AppIcon name="download" :size="19" /></span>
        <span class="brand__name">Don<span class="brand__accent">Download</span></span>
      </RouterLink>

      <nav class="desktop-nav" aria-label="Navegación principal">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="desktop-nav__link"
          :class="{ 'is-active': isActive(link.to) }"
          :aria-current="isActive(link.to) ? 'page' : undefined"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          class="icon-btn"
          :aria-label="theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          @click="toggleTheme"
        >
          <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="19" />
        </button>

        <button type="button" class="btn btn--primary btn--sm header-cta" @click="goAnalyze">
          Analizar enlace
        </button>

        <button
          type="button"
          class="icon-btn menu-toggle"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          aria-label="Abrir menú de navegación"
          @click="open = true"
        >
          <AppIcon name="menu" :size="21" />
        </button>
      </div>
    </div>

    <Transition name="menu-fade">
      <div v-if="open" class="menu-backdrop" @click="open = false" />
    </Transition>

    <Transition name="menu-slide">
      <div v-if="open" id="mobile-menu" class="mobile-menu">
        <div class="mobile-menu__head">
          <span class="mobile-menu__title">Menú</span>
          <button type="button" class="icon-btn" aria-label="Cerrar menú" @click="open = false">
            <AppIcon name="close" :size="20" />
          </button>
        </div>

        <nav class="mobile-menu__nav" aria-label="Navegación móvil">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="mobile-menu__link"
            :class="{ 'is-active': isActive(link.to) }"
          >
            <span>{{ link.label }}</span>
            <AppIcon name="chevron-right" :size="18" />
          </RouterLink>
        </nav>

        <div class="mobile-menu__foot">
          <button type="button" class="btn btn--primary btn--block" @click="goAnalyze">
            <AppIcon name="link" :size="18" />
            Analizar un enlace
          </button>
          <p class="tiny muted">
            Solo para contenido propio, autorizado o de dominio público.
          </p>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: var(--bg-veil);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid var(--separator);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  height: var(--header-h);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--text);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.06rem;
  letter-spacing: -0.03em;
  text-decoration: none;
  flex: none;
}

.brand:hover {
  text-decoration: none;
}

.brand__mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: linear-gradient(160deg, #4aa3ff, var(--accent));
  color: #fff;
  box-shadow: 0 6px 14px -8px rgba(0, 122, 255, 0.9);
}

.brand__accent {
  color: var(--accent);
}

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-pill);
}

.desktop-nav__link {
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  color: var(--text-2);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition:
    color var(--dur-fast) var(--ease),
    background var(--dur-fast) var(--ease);
}

.desktop-nav__link:hover {
  background: var(--fill);
  color: var(--text);
  text-decoration: none;
}

.desktop-nav__link.is-active {
  background: var(--surface);
  color: var(--text);
  font-weight: 600;
  box-shadow: var(--shadow-sm);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.header-cta {
  margin-left: 6px;
}

.menu-toggle {
  display: none;
}

.menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(2px);
}

.mobile-menu {
  position: fixed;
  z-index: 80;
  right: var(--gutter);
  top: calc(var(--header-h) + 10px);
  width: min(360px, calc(100vw - var(--gutter) * 2));
  padding: 14px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.mobile-menu__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 6px 10px;
}

.mobile-menu__title {
  font-size: 0.78rem;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-3);
}

.mobile-menu__nav {
  display: grid;
  gap: 2px;
}

.mobile-menu__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px;
  border-radius: var(--radius-sm);
  color: var(--text);
  font-weight: 500;
  text-decoration: none;
}

.mobile-menu__link :deep(svg) {
  color: var(--text-3);
}

.mobile-menu__link:hover {
  background: var(--surface-2);
  text-decoration: none;
}

.mobile-menu__link.is-active {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}

.mobile-menu__link.is-active :deep(svg) {
  color: var(--accent);
}

.mobile-menu__foot {
  display: grid;
  gap: 10px;
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--separator);
}

.mobile-menu__foot p {
  text-align: center;
}

.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: opacity var(--dur) var(--ease);
}

.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
}

.menu-slide-enter-active,
.menu-slide-leave-active {
  transition:
    opacity var(--dur) var(--ease),
    transform var(--dur) var(--ease);
}

.menu-slide-enter-from,
.menu-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}

@media (max-width: 900px) {
  .desktop-nav {
    display: none;
  }

  .menu-toggle {
    display: inline-grid;
  }
}

@media (max-width: 560px) {
  .header-cta {
    display: none;
  }
}

/* Sin backdrop-filter (navegadores antiguos o GPU desactivada) el velo
   translúcido deja pasar el texto: usamos un fondo opaco. */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .site-header {
    background: var(--bg);
  }
}
</style>
