<script setup>
import AppIcon from '@/components/AppIcon.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useSeo } from '@/composables/useSeo'

useSeo({
  title: 'Cómo funciona',
  description:
    'Así funciona DonDownload: pega un enlace, compara las calidades disponibles y descarga el archivo que elijas en MP4 o MP3. Sin registro.',
  path: '/como-funciona',
})

const steps = [
  {
    icon: 'link',
    title: 'Copia y pega el enlace',
    text: 'Usa la URL pública del video o audio. Aceptamos enlaces http y https de las fuentes compatibles. Si el contenido es privado o de pago, no lo procesamos.',
  },
  {
    icon: 'bolt',
    title: 'Analizamos el enlace',
    text: 'Consultamos las calidades que el origen expone para ese archivo: resolución, códec, contenedor y un tamaño estimado. Sin descargar nada en tu equipo todavía.',
  },
  {
    icon: 'scale',
    title: 'Compara y elige',
    text: 'Cambia entre video y audio con el selector. Verás cada opción con su formato y peso aproximado para elegir la que mejor encaje con tu espacio o tu conexión.',
  },
  {
    icon: 'download',
    title: 'Descarga',
    text: 'Confirma que tienes derechos sobre el contenido y pulsa descargar. Preparamos el archivo y lo enviamos directamente a tu carpeta de descargas.',
  },
]

const canDo = [
  'Descargar contenido propio o de tu marca',
  'Material con licencia abierta o de dominio público',
  'Archivos para los que tienes permiso expreso del autor',
  'Audio y video de fuentes que permiten la descarga',
]

const cantDo = [
  'Eludir DRM ni protecciones tecnológicas',
  'Acceder a contenido privado, de pago o con suscripción',
  'Alojar, replicar o distribuir el contenido descargado',
  'Garantizar disponibilidad de una plataforma concreta',
]
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Guía rápida"
      title="Cómo funciona"
      lede="De un enlace a tu archivo en cuatro pasos. Sin cuentas, sin software y con toda la información antes de descargar."
    >
      <div class="page-actions">
        <RouterLink to="/" class="btn btn--primary">Analizar un enlace</RouterLink>
        <RouterLink to="/faq" class="btn btn--surface">Ver preguntas frecuentes</RouterLink>
      </div>
    </PageHeader>

    <section class="container section--tight">
      <ol class="flow">
        <li v-for="(step, index) in steps" :key="step.title" class="flow__item">
          <div class="flow__marker">
            <span class="flow__num">{{ index + 1 }}</span>
            <span class="flow__icon"><AppIcon :name="step.icon" :size="19" /></span>
          </div>
          <div class="flow__content">
            <h2 class="flow__title">{{ step.title }}</h2>
            <p class="flow__text">{{ step.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section class="container section--tight">
      <div class="section-head">
        <div>
          <span class="eyebrow">Formatos</span>
          <h2 class="section-head__title">Qué puedes descargar</h2>
        </div>
      </div>

      <div class="formats">
        <article class="format card card--pad">
          <span class="format__icon"><AppIcon name="video" :size="22" /></span>
          <h3 class="format__title">Video</h3>
          <p class="format__text">
            Archivos MP4 o WebM, desde 360p hasta 4K cuando el original lo ofrece. La resolución y el
            códec dependen de lo que exponga la fuente.
          </p>
          <div class="format__tags">
            <span class="badge">MP4</span>
            <span class="badge">WebM</span>
            <span class="badge">Hasta 2160p*</span>
          </div>
        </article>

        <article class="format card card--pad">
          <span class="format__icon format__icon--audio"><AppIcon name="music" :size="22" /></span>
          <h3 class="format__title">Audio</h3>
          <p class="format__text">
            Solo la pista de sonido, en MP3 o M4A. Ideal para entrevistas, clases y música de la que
            tengas derechos.
          </p>
          <div class="format__tags">
            <span class="badge">MP3</span>
            <span class="badge">M4A</span>
            <span class="badge">Hasta 320 kbps</span>
          </div>
        </article>
      </div>

      <p class="formats__note">*La calidad máxima siempre la determina el archivo original.</p>
    </section>

    <section class="container section--tight">
      <div class="section-head">
        <div>
          <span class="eyebrow">Límites claros</span>
          <h2 class="section-head__title">Lo que sí y lo que no</h2>
        </div>
      </div>

      <div class="limits">
        <article class="limits__col card">
          <div class="limits__head">
            <span class="limits__icon limits__icon--ok"><AppIcon name="check" :size="17" /></span>
            <h3>Sí podemos</h3>
          </div>
          <ul class="limits__list">
            <li v-for="item in canDo" :key="item">
              <AppIcon name="check" :size="15" />
              {{ item }}
            </li>
          </ul>
        </article>

        <article class="limits__col card">
          <div class="limits__head">
            <span class="limits__icon limits__icon--no"><AppIcon name="close" :size="17" /></span>
            <h3>No podemos</h3>
          </div>
          <ul class="limits__list limits__list--muted">
            <li v-for="item in cantDo" :key="item">
              <AppIcon name="close" :size="15" />
              {{ item }}
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section class="container section--tight">
      <div class="callout-band card card--pad">
        <div>
          <h2 class="callout-band__title">¿Tienes dudas sobre un caso concreto?</h2>
          <p>Consúltanos antes de descargar. Respondemos a titulares, creadores y usuarios.</p>
        </div>
        <RouterLink to="/contacto" class="btn btn--primary">
          <AppIcon name="mail" :size="17" />
          Contactar
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

.flow {
  display: grid;
  gap: 0;
  max-width: 780px;
  list-style: none;
}

.flow__item {
  display: flex;
  gap: 18px;
  padding-bottom: 26px;
  position: relative;
}

.flow__item::before {
  content: "";
  position: absolute;
  left: 23px;
  top: 52px;
  bottom: 0;
  width: 2px;
  background: var(--separator);
}

.flow__item:last-child {
  padding-bottom: 0;
}

.flow__item:last-child::before {
  display: none;
}

.flow__marker {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: none;
}

.flow__num {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: var(--accent);
  color: #fff;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 700;
  box-shadow: 0 8px 18px -12px rgba(0, 122, 255, 0.9);
}

.flow__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--surface);
  border: 1px solid var(--separator);
  color: var(--text-2);
}

.flow__title {
  font-size: 1.1rem;
  letter-spacing: -0.02em;
  margin-top: 6px;
}

.flow__text {
  margin-top: 6px;
  color: var(--text-2);
  font-size: 0.92rem;
  line-height: 1.65;
  max-width: 62ch;
}

.formats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.format__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--accent-soft);
  color: var(--accent);
}

.format__icon--audio {
  background: color-mix(in srgb, var(--purple) 14%, transparent);
  color: var(--purple);
}

.format__title {
  margin-top: 14px;
  font-size: 1.08rem;
}

.format__text {
  margin-top: 6px;
  color: var(--text-2);
  font-size: 0.9rem;
  line-height: 1.6;
}

.format__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}

.formats__note {
  margin-top: 12px;
  color: var(--text-3);
  font-size: 0.76rem;
}

.limits {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.limits__col {
  padding: 20px;
}

.limits__head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.limits__head h3 {
  font-size: 1rem;
}

.limits__icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
}

.limits__icon--ok {
  background: var(--success-soft);
  color: var(--success);
}

.limits__icon--no {
  background: var(--danger-soft);
  color: var(--danger);
}

.limits__list {
  display: grid;
  gap: 9px;
  list-style: none;
}

.limits__list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--text-2);
  font-size: 0.88rem;
  line-height: 1.45;
}

.limits__list li :deep(svg) {
  flex: none;
  margin-top: 3px;
  color: var(--success);
}

.limits__list--muted li :deep(svg) {
  color: var(--danger);
}

.callout-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
}

.callout-band__title {
  font-size: 1.15rem;
}

.callout-band p {
  margin-top: 5px;
  color: var(--text-2);
  font-size: 0.9rem;
}

@media (max-width: 760px) {
  .formats,
  .limits {
    grid-template-columns: 1fr;
  }

  .callout-band .btn {
    width: 100%;
  }
}
</style>
