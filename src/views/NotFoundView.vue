<script setup>
import AppIcon from '@/components/AppIcon.vue'
import { useSeo } from '@/composables/useSeo'

useSeo({
  title: 'Página no encontrada',
  description: 'La página que buscas no existe o ha cambiado de dirección.',
  path: '/404',
  noindex: true,
})
</script>

<template>
  <div class="not-found">
    <div class="container">
      <span class="not-found__code">404</span>
      <h1 class="not-found__title">Esta página se ha ido sin descargar</h1>
      <p class="not-found__text">
        El enlace que has seguido no existe o ha cambiado de sitio. Vuelve al inicio y pega el enlace
        que quieras analizar.
      </p>
      <div class="not-found__actions">
        <RouterLink to="/" class="btn btn--primary">
          <AppIcon name="download" :size="17" />
          Ir al inicio
        </RouterLink>
        <RouterLink to="/faq" class="btn btn--surface">Ver preguntas frecuentes</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: grid;
  place-items: center;
  min-height: 62vh;
  padding-block: 60px;
  text-align: center;
}

.not-found__code {
  font-family: var(--font-display);
  font-size: clamp(4.5rem, 14vw, 8rem);
  font-weight: 700;
  letter-spacing: -0.06em;
  line-height: 1;
  background: linear-gradient(120deg, var(--accent), var(--purple));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.not-found__title {
  margin-top: 10px;
  font-size: clamp(1.4rem, 3.4vw, 2rem);
}

.not-found__text {
  margin-top: 10px;
  max-width: 46ch;
  color: var(--text-2);
  font-size: 0.95rem;
  line-height: 1.6;
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}
</style>
