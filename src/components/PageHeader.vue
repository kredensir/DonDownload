<script setup>
import AppIcon from '@/components/AppIcon.vue'

defineProps({
  title: { type: String, required: true },
  lede: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
})
</script>

<template>
  <header class="page-header">
    <div class="container">
      <nav class="crumbs" aria-label="Migas de pan">
        <RouterLink to="/">Inicio</RouterLink>
        <AppIcon name="chevron-right" :size="13" />
        <span aria-current="page">{{ title }}</span>
      </nav>

      <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
      <h1 class="page-header__title">{{ title }}</h1>
      <p v-if="lede" class="page-header__lede">{{ lede }}</p>

      <slot />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  position: relative;
  padding-block: clamp(28px, 5vw, 52px) clamp(8px, 2vw, 16px);
}

.crumbs {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 22px;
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

.page-header__title {
  margin-top: 14px;
  font-size: clamp(1.9rem, 4.6vw, 2.9rem);
  max-width: 20ch;
}

.page-header__lede {
  margin-top: 12px;
  max-width: 62ch;
  color: var(--text-2);
  font-size: clamp(0.98rem, 1.6vw, 1.08rem);
  line-height: 1.6;
}
</style>
