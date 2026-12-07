<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import UrlForm from '@/components/UrlForm.vue'
import MediaResult from '@/components/MediaResult.vue'
import FaqItem from '@/components/FaqItem.vue'
import { useSeo } from '@/composables/useSeo'
import { useDownload } from '@/composables/useDownload'
import { pushToast } from '@/composables/useToast'
import { analyzeMedia } from '@/services/resolver'
import { normalizeInput } from '@/utils/url'
import { site } from '@/config/site'

const route = useRoute()

const url = ref('')
const error = ref('')
const loading = ref(false)
const media = ref(null)
const recent = ref([])
const formRef = ref(null)

const { busy, progress, message, start } = useDownload()

useSeo({
  title: 'Descargador de video y audio online',
  description: site.description,
  path: '/',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: site.name,
    url: site.url,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web',
    inLanguage: 'es',
    description: site.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    featureList: [
      'Análisis de enlaces de video y audio',
      'Selección de calidad antes de descargar',
      'Descarga en MP4 y MP3',
      'Sin registro',
    ],
  },
})

const features = [
  {
    icon: 'bolt',
    title: 'Sin cuentas ni instalar nada',
    text: 'Abres, pegas y descargas. No pedimos correo, teléfono ni tarjeta.',
  },
  {
    icon: 'scale',
    title: 'Decisiones informadas',
    text: 'Ves resolución, formato y tamaño estimado de cada calidad antes de elegir.',
  },
  {
    icon: 'shield',
    title: 'Privado por diseño',
    text: 'No guardamos tus enlaces ni el contenido. Las preferencias se quedan en tu navegador.',
  },
]

const steps = [
  {
    icon: 'link',
    title: 'Pega el enlace',
    text: 'Copia la URL del video o audio que puedes descargar y pégala en el buscador.',
  },
  {
    icon: 'scale',
    title: 'Compara calidades',
    text: 'Analizamos el enlace y te mostramos todas las calidades disponibles con su tamaño.',
  },
  {
    icon: 'download',
    title: 'Descarga y listo',
    text: 'Elige una, confirma que tienes derechos y descarga el archivo directamente.',
  },
]

const compatible = [
  { icon: 'video', label: 'MP4' },
  { icon: 'video', label: 'WebM' },
  { icon: 'music', label: 'MP3' },
  { icon: 'music', label: 'M4A' },
  { icon: 'link', label: 'Enlaces directos' },
  { icon: 'shield', label: 'Fuentes autorizadas' },
]

const faqPreview = [
  {
    q: '¿Es gratis?',
    a: 'Sí. Analizar un enlace y elegir la calidad no tiene coste. No hay suscripciones ni descargas de pago.',
  },
  {
    q: '¿Qué contenido puedo descargar?',
    a: 'Solo aquel del que eres titular, que cuenta con licencia abierta o para el que tienes permiso expreso del autor. No procesamos contenido privado, de pago ni protegido con DRM.',
  },
  {
    q: '¿Guardáis los enlaces que pego?',
    a: 'No. El análisis es efímero y el historial de esta página vive únicamente en tu navegador.',
  },
]

const RECENT_KEY = 'dd-recent-v1'

function loadRecent() {
  try {
    const stored = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
    if (Array.isArray(stored)) recent.value = stored.slice(0, 4)
  } catch {
    recent.value = []
  }
}

function saveRecent(result) {
  const entry = {
    url: result.url,
    title: result.title,
    domain: result.domain,
    color: result.source.color,
  }
  const next = [entry, ...recent.value.filter((item) => item.url !== entry.url)].slice(0, 4)
  recent.value = next
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* almacenamiento no disponible */
  }
}

async function analyze() {
  if (loading.value) return

  const normalized = normalizeInput(url.value)
  if (!normalized.ok) {
    error.value = normalized.error
    formRef.value?.focus()
    return
  }

  error.value = ''
  url.value = normalized.href
  loading.value = true
  media.value = null

  try {
    const result = await analyzeMedia(normalized.href)
    media.value = result
    saveRecent(result)
    window.requestAnimationFrame(() => {
      document.getElementById('resultado')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  } catch (requestError) {
    error.value =
      requestError?.message || 'No hemos podido analizar el enlace. Inténtalo de nuevo.'
    window.requestAnimationFrame(() => formRef.value?.focus())
  } finally {
    loading.value = false
  }
}

function resetResult() {
  media.value = null
  error.value = ''
  url.value = ''
  formRef.value?.focus()
}

function useRecent(item) {
  url.value = item.url
  analyze()
}

function onPasteError() {
  pushToast('Tu navegador no permite leer el portapapeles. Pega el enlace manualmente.', {
    tone: 'default',
  })
}

function useExample() {
  url.value = 'https://example.com/mi-video-de-ejemplo'
  formRef.value?.focus()
}

function scrollToForm() {
  document.getElementById('analizar')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  formRef.value?.focus({ preventScroll: true })
}

onMounted(() => {
  loadRecent()
  const queryUrl = route.query.url
  if (typeof queryUrl === 'string' && queryUrl.trim()) {
    url.value = queryUrl
    analyze()
  }
})
</script>

<template>
  <div class="home">
    <!-- ===================== HERO ===================== -->
    <section class="hero">
      <div class="container">
        <div class="hero__inner">
          <span class="eyebrow">
            <AppIcon name="sparkle" :size="13" />
            Descarga con criterio
          </span>

          <h1 class="hero__title">
            Tu contenido,<br />
            <span class="hero__gradient">en la calidad que elijas.</span>
          </h1>

          <p class="hero__lede">
            Pega un enlace y compara las calidades de video y audio disponibles antes de descargar.
            Sin registro, sin instalar nada y sin sorpresas.
          </p>

          <div id="analizar" class="hero__panel card card--raised">
            <UrlForm
              ref="formRef"
              v-model="url"
              :loading="loading"
              :error="error"
              @submit="analyze"
              @paste-error="onPasteError"
            />

            <div class="hero__extras">
              <div class="hero__trust">
                <span class="trust-item"><AppIcon name="check" :size="13" /> Sin registro</span>
                <span class="trust-item"><AppIcon name="check" :size="13" /> MP4 y MP3</span>
                <span class="trust-item"><AppIcon name="check" :size="13" /> Hasta 4K*</span>
              </div>
              <button type="button" class="hero__example" @click="useExample">
                Usar enlace de ejemplo
                <AppIcon name="arrow-right" :size="14" />
              </button>
            </div>

            <div v-if="recent.length" class="recent">
              <span class="recent__label">Recientes</span>
              <button
                v-for="item in recent"
                :key="item.url"
                type="button"
                class="recent__chip"
                :title="item.title"
                @click="useRecent(item)"
              >
                <span class="recent__dot" :style="{ background: item.color }" />
                {{ item.domain }}
              </button>
            </div>
          </div>

          <p class="hero__note">
            *Cuando la fuente y el archivo original lo permiten. Solo contenido propio, autorizado
            o de dominio público.
          </p>
        </div>
      </div>
    </section>

    <!-- ===================== RESULTADO ===================== -->
    <section v-if="media" id="resultado" class="result-section">
      <div class="container">
        <MediaResult
          :media="media"
          :busy="busy"
          :progress="progress"
          :status="message"
          @reset="resetResult"
          @download="(format) => start(media, format)"
        />
      </div>
    </section>

    <!-- ===================== FUENTES ===================== -->
    <section class="sources-section section--tight">
      <div class="container">
        <div class="sources">
          <span class="sources__label">Compatible con</span>
          <ul class="sources__list">
            <li v-for="item in compatible" :key="item.label" class="source-pill">
              <AppIcon :name="item.icon" :size="13" class="source-pill__icon" />
              {{ item.label }}
            </li>
          </ul>
        </div>
        <p class="sources__note">
          Analizamos archivos públicos de audio y video servidos directamente y fuentes con
          autorización. El contenido de plataformas cerradas (YouTube, TikTok, Instagram…) necesita
          una API con licencia: si no está habilitada, no procesamos esos enlaces.
        </p>
      </div>
    </section>

    <!-- ===================== CÓMO FUNCIONA ===================== -->
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">En tres pasos</span>
            <h2 class="section-head__title">Menos pasos, más control</h2>
          </div>
          <RouterLink to="/como-funciona" class="btn btn--ghost btn--sm">
            Ver cómo funciona
            <AppIcon name="arrow-right" :size="16" />
          </RouterLink>
        </div>

        <div class="steps">
          <article v-for="(step, index) in steps" :key="step.title" class="step card">
            <div class="step__top">
              <span class="step__icon"><AppIcon :name="step.icon" :size="20" /></span>
              <span class="step__num">0{{ index + 1 }}</span>
            </div>
            <h3 class="step__title">{{ step.title }}</h3>
            <p class="step__text">{{ step.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- ===================== FEATURES ===================== -->
    <section class="section section--tight">
      <div class="container">
        <div class="features">
          <article v-for="feature in features" :key="feature.title" class="feature">
            <span class="feature__icon"><AppIcon :name="feature.icon" :size="19" /></span>
            <div>
              <h3 class="feature__title">{{ feature.title }}</h3>
              <p class="feature__text">{{ feature.text }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ===================== AVISO LEGAL ===================== -->
    <section class="section section--tight">
      <div class="container">
        <div class="legal-band card card--pad">
          <div class="legal-band__icon"><AppIcon name="shield" :size="22" /></div>
          <div class="legal-band__body">
            <h2 class="legal-band__title">Descarga solo lo que puedes descargar</h2>
            <p>
              DonDownload no aloja contenido ni elude protecciones técnicas. Si no eres el titular,
              no tienes licencia o no cuentas con permiso, usa las opciones oficiales de la
              plataforma. Los titulares pueden solicitar la retirada de un enlace en cualquier
              momento.
            </p>
          </div>
          <div class="legal-band__actions">
            <RouterLink to="/legal/terminos" class="btn btn--surface btn--sm">Términos de uso</RouterLink>
            <RouterLink to="/legal/dmca" class="btn btn--ghost btn--sm">Retirada de contenido</RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================== FAQ ===================== -->
    <section class="section section--tight">
      <div class="container container--narrow">
        <div class="section-head section-head--center">
          <div>
            <span class="eyebrow">Dudas frecuentes</span>
            <h2 class="section-head__title">Antes de descargar</h2>
          </div>
        </div>

        <div class="faq-box card card--pad">
          <FaqItem v-for="item in faqPreview" :key="item.q" :question="item.q">
            <p>{{ item.a }}</p>
          </FaqItem>
        </div>

        <div class="faq-more">
          <RouterLink to="/faq" class="btn btn--surface">
            Ver todas las preguntas
            <AppIcon name="arrow-right" :size="16" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ===================== CTA ===================== -->
    <section class="section--tight">
      <div class="container">
        <div class="cta">
          <div class="cta__content">
            <h2 class="cta__title">¿Un enlace a mano?</h2>
            <p class="cta__text">Analízalo en segundos y elige la calidad exacta que necesitas.</p>
          </div>
          <button type="button" class="btn btn--surface btn--lg cta__button" @click="scrollToForm">
            <AppIcon name="link" :size="18" />
            Analizar un enlace
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  overflow: hidden;
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  padding-block: clamp(40px, 7vw, 76px) clamp(20px, 3vw, 34px);
}

.hero::before {
  content: "";
  position: absolute;
  inset: -160px 0 auto;
  height: 560px;
  background:
    radial-gradient(46% 60% at 26% 42%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%),
    radial-gradient(38% 52% at 78% 30%, color-mix(in srgb, var(--purple) 16%, transparent), transparent 70%);
  filter: blur(14px);
  pointer-events: none;
}

.hero__inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 820px;
  margin-inline: auto;
}

.hero__title {
  margin-top: 18px;
}

.hero__gradient {
  background: linear-gradient(100deg, var(--accent), color-mix(in srgb, var(--purple) 72%, var(--accent)));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero__lede {
  max-width: 54ch;
  margin-top: 14px;
  color: var(--text-2);
  font-size: clamp(1rem, 1.6vw, 1.1rem);
  line-height: 1.6;
}

.hero__panel {
  width: 100%;
  margin-top: 28px;
  padding: clamp(16px, 2.4vw, 22px);
  text-align: left;
  border-radius: var(--radius-xl);
  background: var(--surface);
}

.hero__extras {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 18px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 13px;
  border-top: 1px solid var(--separator);
}

.hero__trust {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
}

.trust-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-3);
  font-size: 0.79rem;
  font-weight: 500;
}

.trust-item :deep(svg) {
  color: var(--success);
}

.hero__example {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--accent);
  font-size: 0.79rem;
  font-weight: 600;
}

.hero__example:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.recent {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.recent__label {
  color: var(--text-3);
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.recent__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 190px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--fill);
  color: var(--text-2);
  font-size: 0.76rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition:
    background var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease);
}

.recent__chip:hover {
  background: var(--fill-2);
  color: var(--text);
}

.recent__dot {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 50%;
}

.hero__note {
  margin-top: 12px;
  color: var(--text-3);
  font-size: 0.74rem;
}

/* ---------- Resultado ---------- */
.result-section {
  padding-block: 12px 8px;
}

/* ---------- Fuentes ---------- */
.sources-section {
  padding-top: clamp(28px, 4vw, 44px);
}

.sources {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sources__label {
  flex: none;
  color: var(--text-3);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.sources__list {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 2px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  mask-image: linear-gradient(90deg, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, #000 92%, transparent);
}

.sources__list::-webkit-scrollbar {
  display: none;
}

.source-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 5px 11px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-pill);
  background: var(--surface);
  color: var(--text-2);
  font-size: 0.79rem;
  font-weight: 500;
  white-space: nowrap;
}

.source-pill__icon {
  color: var(--text-3);
}

.sources__note {
  margin-top: 12px;
  color: var(--text-3);
  font-size: 0.74rem;
  max-width: 76ch;
}

/* ---------- Secciones ---------- */
.section-head__title {
  margin-top: 12px;
}

.section-head--center {
  justify-content: center;
  text-align: center;
}

.steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.step {
  padding: 20px;
}

.step__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.step__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--accent);
}

.step__num {
  font-family: var(--font-display);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-3);
  font-variant-numeric: tabular-nums;
}

.step__title {
  font-size: 1.03rem;
  letter-spacing: -0.02em;
}

.step__text {
  margin-top: 6px;
  color: var(--text-2);
  font-size: 0.88rem;
  line-height: 1.55;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg);
  background: var(--surface-2);
}

.feature {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px;
}

.feature__icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 11px;
  background: var(--surface);
  border: 1px solid var(--separator);
  color: var(--text);
}

.feature__title {
  font-size: 0.95rem;
  letter-spacing: -0.015em;
}

.feature__text {
  margin-top: 4px;
  color: var(--text-2);
  font-size: 0.83rem;
  line-height: 1.5;
}

/* ---------- Aviso legal ---------- */
.legal-band {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  flex-wrap: wrap;
}

.legal-band__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex: none;
  border-radius: 14px;
  background: var(--success-soft);
  color: var(--success);
}

.legal-band__body {
  flex: 1 1 380px;
}

.legal-band__title {
  font-size: 1.1rem;
  letter-spacing: -0.02em;
}

.legal-band__body p {
  margin-top: 6px;
  max-width: 70ch;
  color: var(--text-2);
  font-size: 0.88rem;
  line-height: 1.6;
}

.legal-band__actions {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-left: auto;
}

/* ---------- FAQ ---------- */
.faq-box {
  margin-top: 6px;
  padding-block: 6px;
}

.faq-more {
  display: flex;
  justify-content: center;
  margin-top: 22px;
}

/* ---------- CTA ---------- */
.cta {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  flex-wrap: wrap;
  padding: clamp(22px, 4vw, 36px);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(80% 140% at 100% 0%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 60%),
    linear-gradient(120deg, var(--surface), var(--surface-2));
  border: 1px solid var(--separator);
  overflow: hidden;
}

.cta__title {
  font-size: clamp(1.3rem, 3vw, 1.7rem);
}

.cta__text {
  margin-top: 5px;
  color: var(--text-2);
  font-size: 0.92rem;
}

.cta__button {
  flex: none;
}

/* ---------- Responsive ---------- */
@media (max-width: 900px) {
  .steps,
  .features {
    grid-template-columns: 1fr;
  }

  .features {
    gap: 4px;
  }
}

@media (max-width: 700px) {
  .sources {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .sources__list {
    width: 100%;
  }

  .legal-band__actions {
    flex-direction: row;
    flex-wrap: wrap;
    margin-left: 0;
  }

  .cta__button {
    width: 100%;
  }
}

@media (max-width: 520px) {
  .hero__extras {
    justify-content: flex-start;
  }

  .hero__example {
    order: 3;
  }
}
</style>
