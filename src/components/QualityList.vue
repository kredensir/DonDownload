<script setup>
import AppIcon from '@/components/AppIcon.vue'
import { formatBytes } from '@/utils/format'

const props = defineProps({
  formats: { type: Array, required: true },
  modelValue: { type: String, default: '' },
  legend: { type: String, default: 'Calidades disponibles' },
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="quality" role="radiogroup" :aria-label="legend">
    <label
      v-for="format in formats"
      :key="format.id"
      class="quality__row"
      :class="{ 'is-selected': format.id === modelValue }"
    >
      <input
        class="sr-only"
        type="radio"
        name="quality"
        :value="format.id"
        :checked="format.id === modelValue"
        @change="emit('update:modelValue', format.id)"
      />

      <span class="quality__tag">{{ format.container.toUpperCase() }}</span>

      <span class="quality__body">
        <span class="quality__title">
          {{ format.label }}
          <span v-if="format.recommended" class="badge badge--accent">Recomendado</span>
        </span>
        <span class="quality__detail">{{ format.detail }}</span>
      </span>

      <span v-if="format.approxBytes" class="quality__size">
        {{ formatBytes(format.approxBytes) }}
      </span>
      <span class="quality__radio" aria-hidden="true">
        <AppIcon name="check" :size="12" />
      </span>
    </label>
  </div>
</template>

<style scoped>
.quality {
  display: grid;
  gap: 6px;
}

.quality__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 13px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  cursor: pointer;
  transition:
    background var(--dur-fast) var(--ease),
    border-color var(--dur-fast) var(--ease),
    transform var(--dur-fast) var(--ease);
}

.quality__row:hover {
  background: var(--surface-sunken);
}

.quality__row:active {
  transform: scale(0.995);
}

.quality__row.is-selected {
  border-color: var(--accent);
  background: var(--accent-softer);
}

.quality__row:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.quality__tag {
  display: grid;
  place-items: center;
  width: 42px;
  height: 30px;
  flex: none;
  border-radius: 7px;
  background: var(--surface);
  border: 1px solid var(--separator);
  color: var(--text-2);
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.quality__row.is-selected .quality__tag {
  background: var(--accent);
  border-color: transparent;
  color: #fff;
}

.quality__body {
  display: grid;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.quality__title {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  color: var(--text);
  font-size: 0.93rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.quality__detail {
  color: var(--text-3);
  font-size: 0.76rem;
  font-variant-numeric: tabular-nums;
}

.quality__size {
  flex: none;
  color: var(--text-2);
  font-size: 0.82rem;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}

.quality__radio {
  display: grid;
  place-items: center;
  width: 21px;
  height: 21px;
  flex: none;
  border: 1.5px solid var(--separator-strong);
  border-radius: 50%;
  color: transparent;
  transition:
    background var(--dur-fast) var(--ease),
    border-color var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease);
}

.quality__row.is-selected .quality__radio {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

@media (max-width: 480px) {
  .quality__row {
    gap: 10px;
    padding: 10px 11px;
  }

  .quality__tag {
    width: 36px;
    height: 27px;
    font-size: 0.58rem;
  }

  .quality__size {
    display: none;
  }
}
</style>
