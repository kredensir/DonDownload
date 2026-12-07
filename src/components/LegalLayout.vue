<script setup>
import AppIcon from '@/components/AppIcon.vue'
import { site } from '@/config/site'

defineProps({
  title: { type: String, required: true },
  intro: { type: String, default: '' },
  updated: { type: String, default: site.legalUpdated },
  toc: { type: Array, default: () => [] },
  label: { type: String, default: 'Legal' },
})
</script>

<template>
  <div class="legal-page">
    <div class="container container--legal">
      <nav class="crumbs" aria-label="Migas de pan">
        <RouterLink to="/">Inicio</RouterLink>
        <AppIcon name="chevron-right" :size="13" />
        <RouterLink to="/legal/terminos">Legal</RouterLink>
        <AppIcon name="chevron-right" :size="13" />
        <span aria-current="page">{{ label }}</span>
      </nav>

      <header class="legal-head">
        <span class="eyebrow">Documento legal</span>
        <h1 class="legal-head__title">{{ title }}</h1>
        <p v-if="intro" class="legal-head__intro">{{ intro }}</p>
        <p class="legal-head__updated">
          <AppIcon name="info" :size="14" />
          Última actualización: {{ updated }}
        </p>
      </header>

      <div class="legal-grid">
        <aside v-if="toc.length" class="toc" aria-label="Contenido del documento">
          <p class="toc__title">En esta página</p>
          <a v-for="item in toc" :key="item.id" :href="`#${item.id}`" class="toc__link">
            {{ item.label }}
          </a>
        </aside>

        <article class="prose legal-body">
          <slot />
        </article>
      </div>

      <aside class="legal-contact card">
        <div class="legal-contact__icon"><AppIcon name="mail" :size="19" /></div>
        <div>
          <h2 class="legal-contact__title">¿Necesitas aclarar algo?</h2>
          <p>
            Escríbenos a
            <a :href="`mailto:${site.emails.legal}`">{{ site.emails.legal }}</a>
            y te responderemos lo antes posible. Para retiradas de contenido, usa el canal de
            <RouterLink to="/legal/dmca">copyright</RouterLink>.
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.legal-page {
  padding-block: clamp(24px, 4vw, 44px) 20px;
}

.crumbs {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  color: var(--text-3);
  font-size: 0.78rem;
}

.crumbs a {
  color: var(--text-2);
  font-weight: 500;
}

.crumbs a:hover {
  color: var(--accent);
  text-decoration: none;
}

.legal-head {
  margin-top: 26px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--separator);
}

.legal-head__title {
  margin-top: 14px;
  font-size: clamp(1.9rem, 4.4vw, 2.6rem);
}

.legal-head__intro {
  margin-top: 12px;
  max-width: 66ch;
  color: var(--text-2);
  line-height: 1.6;
}

.legal-head__updated {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding: 5px 11px;
  border-radius: var(--radius-pill);
  background: var(--fill);
  color: var(--text-3);
  font-size: 0.75rem;
  font-weight: 500;
}

.legal-grid {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: clamp(24px, 5vw, 56px);
  padding-block: clamp(28px, 4vw, 42px);
}

.toc {
  position: sticky;
  top: calc(var(--header-h) + 24px);
  display: flex;
  flex-direction: column;
  gap: 3px;
  align-self: start;
  padding-top: 4px;
}

.toc__title {
  margin-bottom: 6px;
  color: var(--text-3);
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.toc__link {
  padding: 5px 9px;
  border-radius: var(--radius-xs);
  color: var(--text-2);
  font-size: 0.82rem;
  text-decoration: none;
  line-height: 1.35;
}

.toc__link:hover {
  background: var(--fill);
  color: var(--text);
  text-decoration: none;
}

.legal-body :deep(h2:first-child) {
  margin-top: 0;
}

.legal-body :deep(h2) {
  padding-top: 8px;
}

.legal-contact {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px;
}

.legal-contact__icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 11px;
  background: var(--accent-soft);
  color: var(--accent);
}

.legal-contact__title {
  font-family: var(--font-sans);
  font-size: 0.95rem;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--text);
}

.legal-contact p {
  margin-top: 3px;
  color: var(--text-2);
  font-size: 0.85rem;
  line-height: 1.55;
}

@media (max-width: 860px) {
  .legal-grid {
    grid-template-columns: 1fr;
  }

  .toc {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 6px;
    padding: 12px;
    border: 1px solid var(--separator);
    border-radius: var(--radius-sm);
    background: var(--surface-2);
  }

  .toc__title {
    width: 100%;
    margin-bottom: 2px;
  }

  .toc__link {
    background: var(--surface);
    border: 1px solid var(--separator);
    font-size: 0.78rem;
  }
}
</style>
