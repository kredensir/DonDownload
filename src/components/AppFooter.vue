<script setup>
import AppIcon from '@/components/AppIcon.vue'
import { site } from '@/config/site'

const product = [
  { to: '/', label: 'Descargar' },
  { to: '/como-funciona', label: 'Cómo funciona' },
  { to: '/faq', label: 'Preguntas frecuentes' },
]

const legal = [
  { to: '/legal/terminos', label: 'Términos de uso' },
  { to: '/legal/privacidad', label: 'Privacidad' },
  { to: '/legal/cookies', label: 'Cookies' },
  { to: '/legal/dmca', label: 'Copyright y retirada' },
]

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <RouterLink to="/" class="footer-brand__logo" aria-label="DonDownload, ir al inicio">
            <span class="footer-brand__mark"><AppIcon name="download" :size="17" /></span>
            <span>Don<span class="footer-brand__accent">Download</span></span>
          </RouterLink>
          <p class="footer-brand__text">
            Elige la calidad exacta antes de descargar. Claro, rápido y sin cuentas.
          </p>
          <span class="badge badge--success">
            <span class="dot" />
            Solo contenido autorizado
          </span>
        </div>

        <nav class="footer-col" aria-label="Producto">
          <h2 class="footer-col__title">Producto</h2>
          <RouterLink v-for="item in product" :key="item.to" :to="item.to" class="footer-link">
            {{ item.label }}
          </RouterLink>
        </nav>

        <nav class="footer-col" aria-label="Legal">
          <h2 class="footer-col__title">Legal</h2>
          <RouterLink v-for="item in legal" :key="item.to" :to="item.to" class="footer-link">
            {{ item.label }}
          </RouterLink>
        </nav>

        <div class="footer-col">
          <h2 class="footer-col__title">Contacto</h2>
          <a class="footer-link" :href="`mailto:${site.emails.support}`">{{ site.emails.support }}</a>
          <a class="footer-link" :href="`mailto:${site.emails.dmca}`">{{ site.emails.dmca }}</a>
          <RouterLink to="/contacto" class="footer-link">Formulario de contacto</RouterLink>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© {{ year }} {{ site.name }}. Todos los derechos reservados.</p>
        <p class="footer-bottom__note">
          {{ site.name }} no aloja contenido audiovisual. Prestamos una herramienta para descargar
          material propio, autorizado o de dominio público. No eludimos sistemas de protección
          tecnológica ni accedemos a contenido privado o de pago.
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: clamp(48px, 7vw, 90px);
  padding-block: 48px calc(32px + var(--safe-b));
  border-top: 1px solid var(--separator);
  background: var(--surface);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1.1fr;
  gap: clamp(24px, 4vw, 48px);
}

.footer-brand {
  display: grid;
  gap: 12px;
  align-content: start;
}

.footer-brand__logo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.03em;
  text-decoration: none;
}

.footer-brand__logo:hover {
  text-decoration: none;
}

.footer-brand__mark {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 8px;
  background: var(--accent);
  color: #fff;
}

.footer-brand__accent {
  color: var(--accent);
}

.footer-brand__text {
  max-width: 30ch;
  color: var(--text-2);
  font-size: 0.9rem;
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 9px;
  align-items: flex-start;
}

.footer-col__title {
  margin-bottom: 3px;
  color: var(--text-3);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 650;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.footer-link {
  color: var(--text-2);
  font-size: 0.9rem;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.footer-link:hover {
  color: var(--text);
  text-decoration: none;
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 32px;
  margin-top: 40px;
  padding-top: 22px;
  border-top: 1px solid var(--separator);
  color: var(--text-3);
  font-size: 0.8rem;
}

.footer-bottom__note {
  max-width: 68ch;
  line-height: 1.6;
}

@media (max-width: 820px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
  }

  .footer-brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 520px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>
