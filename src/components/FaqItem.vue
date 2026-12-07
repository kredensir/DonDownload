<script setup>
import { ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'

defineProps({
  question: { type: String, required: true },
  open: { type: Boolean, default: false },
})
</script>

<template>
  <details class="faq" :open="open">
    <summary class="faq__summary">
      <span>{{ question }}</span>
      <span class="faq__chevron"><AppIcon name="chevron-down" :size="17" /></span>
    </summary>
    <div class="faq__body">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.faq {
  border-bottom: 1px solid var(--separator);
}

.faq:last-child {
  border-bottom: 0;
}

.faq__summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 2px;
  color: var(--text);
  font-size: 0.95rem;
  font-weight: 550;
  letter-spacing: -0.01em;
  list-style: none;
  cursor: pointer;
  border-radius: var(--radius-xs);
}

.faq__summary::-webkit-details-marker {
  display: none;
}

.faq__summary:hover {
  color: var(--accent);
}

.faq__chevron {
  display: grid;
  place-items: center;
  flex: none;
  color: var(--text-3);
  transition: transform var(--dur) var(--ease);
}

.faq[open] .faq__chevron {
  transform: rotate(180deg);
}

.faq__body {
  padding: 0 2px 16px;
  color: var(--text-2);
  font-size: 0.9rem;
  line-height: 1.65;
}

.faq__body :deep(a) {
  color: var(--accent);
}

.faq__body :deep(p + p) {
  margin-top: 0.7em;
}
</style>
