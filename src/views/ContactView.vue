<script setup>
import { reactive, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useSeo } from '@/composables/useSeo'
import { pushToast } from '@/composables/useToast'
import { site } from '@/config/site'

useSeo({
  title: 'Contacto',
  description:
    'Contacta con el equipo de DonDownload para soporte técnico, consultas legales, privacidad o retirada de contenido.',
  path: '/contacto',
})

const channels = [
  {
    icon: 'mail',
    title: 'Soporte técnico',
    text: 'Problemas con un enlace, errores o sugerencias.',
    email: site.emails.support,
  },
  {
    icon: 'scale',
    title: 'Consultas legales',
    text: 'Dudas sobre los términos o el uso permitido.',
    email: site.emails.legal,
  },
  {
    icon: 'shield',
    title: 'Copyright',
    text: 'Retirada de contenido y reclamaciones de titulares.',
    email: site.emails.dmca,
    to: '/legal/dmca',
  },
  {
    icon: 'lock',
    title: 'Privacidad',
    text: 'Ejercicio de derechos sobre datos personales.',
    email: site.emails.privacy,
    to: '/legal/privacidad',
  },
]

const topics = [
  'Soporte técnico',
  'Derechos de autor',
  'Privacidad y datos',
  'Prensa o colaboraciones',
  'Otro',
]

const form = reactive({
  name: '',
  email: '',
  topic: topics[0],
  message: '',
  consent: false,
})

const errors = reactive({})
const status = ref('idle')

function validate() {
  Object.keys(errors).forEach((key) => delete errors[key])

  if (!form.name.trim()) errors.name = 'Indica tu nombre.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = 'Necesitamos un correo válido para responderte.'
  }
  if (form.message.trim().length < 20) {
    errors.message = 'Cuéntanos un poco más (al menos 20 caracteres).'
  }
  if (!form.consent) errors.consent = 'Debes aceptar la política de privacidad.'

  return Object.keys(errors).length === 0
}

async function onSubmit() {
  if (status.value === 'sending') return
  if (!validate()) return

  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT

  if (endpoint) {
    status.value = 'sending'
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form }),
      })
      if (!response.ok) throw new Error('request failed')
      status.value = 'sent'
      pushToast('Mensaje enviado. Te responderemos pronto.', { tone: 'success' })
    } catch {
      status.value = 'idle'
      pushToast('No hemos podido enviar el mensaje. Prueba por correo.', { tone: 'danger' })
    }
    return
  }

  const address =
    form.topic === 'Derechos de autor'
      ? site.emails.dmca
      : form.topic === 'Privacidad y datos'
        ? site.emails.privacy
        : site.emails.support

  const subject = `[${form.topic}] Mensaje de ${form.name}`
  const body = `${form.message}\n\n---\nNombre: ${form.name}\nCorreo: ${form.email}`

  window.location.href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  status.value = 'sent'
  pushToast('Se ha abierto tu cliente de correo con el mensaje preparado.', { tone: 'success' })
}

function resetForm() {
  form.name = ''
  form.email = ''
  form.topic = topics[0]
  form.message = ''
  form.consent = false
  status.value = 'idle'
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Hablemos"
      title="Contacto"
      lede="¿Una duda, una incidencia o una reclamación? Elige el canal adecuado y te responderemos lo antes posible."
    />

    <section class="container section--tight">
      <div class="contact-grid">
        <div class="channels">
          <article v-for="channel in channels" :key="channel.title" class="channel card">
            <span class="channel__icon"><AppIcon :name="channel.icon" :size="18" /></span>
            <div class="channel__body">
              <h2 class="channel__title">{{ channel.title }}</h2>
              <p class="channel__text">{{ channel.text }}</p>
              <a :href="`mailto:${channel.email}`" class="channel__mail">{{ channel.email }}</a>
              <RouterLink v-if="channel.to" :to="channel.to" class="channel__link">
                Ver más
                <AppIcon name="chevron-right" :size="13" />
              </RouterLink>
            </div>
          </article>
        </div>

        <div class="form-card card card--pad">
          <div v-if="status === 'sent'" class="sent">
            <span class="sent__icon"><AppIcon name="check" :size="24" /></span>
            <h2 class="sent__title">Mensaje preparado</h2>
            <p class="sent__text">
              Si no se ha abierto tu cliente de correo, escríbenos directamente a
              <a :href="`mailto:${site.emails.support}`">{{ site.emails.support }}</a>. Respondemos
              normalmente en un plazo de 2 a 3 días laborables.
            </p>
            <button type="button" class="btn btn--secondary" @click="resetForm">
              Enviar otro mensaje
            </button>
          </div>

          <form v-else class="contact-form" novalidate @submit.prevent="onSubmit">
            <h2 class="form-card__title">Escríbenos</h2>
            <p class="form-card__subtitle">Los campos marcados con * son obligatorios.</p>

            <div class="form-row">
              <div class="field">
                <label for="contact-name">Nombre *</label>
                <input
                  id="contact-name"
                  v-model="form.name"
                  class="input"
                  type="text"
                  autocomplete="name"
                  placeholder="Tu nombre"
                  :aria-invalid="Boolean(errors.name)"
                />
                <p v-if="errors.name" class="field__error">{{ errors.name }}</p>
              </div>

              <div class="field">
                <label for="contact-email">Correo electrónico *</label>
                <input
                  id="contact-email"
                  v-model="form.email"
                  class="input"
                  type="email"
                  autocomplete="email"
                  placeholder="nombre@correo.com"
                  :aria-invalid="Boolean(errors.email)"
                />
                <p v-if="errors.email" class="field__error">{{ errors.email }}</p>
              </div>
            </div>

            <div class="field">
              <label for="contact-topic">Motivo</label>
              <select id="contact-topic" v-model="form.topic" class="input">
                <option v-for="topic in topics" :key="topic" :value="topic">{{ topic }}</option>
              </select>
            </div>

            <div class="field">
              <label for="contact-message">Mensaje *</label>
              <textarea
                id="contact-message"
                v-model="form.message"
                class="input"
                placeholder="Cuéntanos qué necesitas. Si es una incidencia, incluye el enlace."
                :aria-invalid="Boolean(errors.message)"
              />
              <p v-if="errors.message" class="field__error">{{ errors.message }}</p>
            </div>

            <label class="consent-check">
              <input v-model="form.consent" type="checkbox" :aria-invalid="Boolean(errors.consent)" />
              <span>
                He leído y acepto la
                <RouterLink to="/legal/privacidad">política de privacidad</RouterLink>.
              </span>
            </label>
            <p v-if="errors.consent" class="field__error">{{ errors.consent }}</p>

            <button type="submit" class="btn btn--primary btn--block btn--lg" :disabled="status === 'sending'">
              <span v-if="status === 'sending'" class="spinner" aria-hidden="true" />
              <AppIcon v-else name="mail" :size="18" />
              {{ status === 'sending' ? 'Enviando…' : 'Enviar mensaje' }}
            </button>

            <p class="form-note">
              Usamos tus datos solo para responder a tu mensaje. No los cedemos a terceros.
            </p>
          </form>
        </div>
      </div>
    </section>

    <section class="container section--tight">
      <div class="sla card card--pad">
        <div class="sla__item">
          <span class="sla__icon"><AppIcon name="bolt" :size="18" /></span>
          <div>
            <h3>Soporte técnico</h3>
            <p>Respuesta orientativa: 2–3 días laborables.</p>
          </div>
        </div>
        <div class="sla__item">
          <span class="sla__icon"><AppIcon name="scale" :size="18" /></span>
          <div>
            <h3>Retiradas de contenido</h3>
            <p>Acuse de recibo y revisión en 72 horas laborables.</p>
          </div>
        </div>
        <div class="sla__item">
          <span class="sla__icon"><AppIcon name="lock" :size="18" /></span>
          <div>
            <h3>Privacidad</h3>
            <p>Derechos atendidos en un máximo de un mes.</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.contact-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 18px;
  align-items: start;
}

.channels {
  display: grid;
  gap: 10px;
}

.channel {
  display: flex;
  gap: 13px;
  padding: 16px;
}

.channel__icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
}

.channel__title {
  font-family: var(--font-sans);
  font-size: 0.94rem;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.channel__text {
  margin-top: 2px;
  color: var(--text-2);
  font-size: 0.82rem;
  line-height: 1.45;
}

.channel__mail {
  display: inline-block;
  margin-top: 6px;
  font-size: 0.82rem;
  font-weight: 550;
  overflow-wrap: anywhere;
}

.channel__link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 10px;
  font-size: 0.78rem;
  color: var(--text-3);
}

.channel__link:hover {
  color: var(--text);
  text-decoration: none;
}

.form-card {
  padding: clamp(20px, 3vw, 30px);
}

.form-card__title {
  font-size: 1.25rem;
}

.form-card__subtitle {
  margin-top: 4px;
  color: var(--text-3);
  font-size: 0.8rem;
}

.contact-form {
  display: grid;
  gap: 14px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.consent-check {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: var(--text-2);
  font-size: 0.82rem;
  line-height: 1.5;
  cursor: pointer;
}

.consent-check input {
  width: 17px;
  height: 17px;
  margin: 2px 0 0;
  flex: none;
  accent-color: var(--accent);
}

.form-note {
  color: var(--text-3);
  font-size: 0.74rem;
  text-align: center;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.sent {
  display: grid;
  justify-items: start;
  gap: 10px;
  padding: 10px 0;
}

.sent__icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
}

.sent__title {
  font-size: 1.2rem;
}

.sent__text {
  color: var(--text-2);
  font-size: 0.9rem;
  line-height: 1.6;
}

.sla {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.sla__item {
  display: flex;
  gap: 11px;
  align-items: flex-start;
}

.sla__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  background: var(--fill);
  color: var(--text-2);
}

.sla h3 {
  font-family: var(--font-sans);
  font-size: 0.88rem;
  font-weight: 650;
}

.sla p {
  margin-top: 2px;
  color: var(--text-2);
  font-size: 0.8rem;
  line-height: 1.45;
}

@media (max-width: 860px) {
  .contact-grid {
    grid-template-columns: 1fr;
  }

  .sla {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
