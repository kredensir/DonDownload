<script setup>
import AppIcon from '@/components/AppIcon.vue'
import { dismissToast, useToast } from '@/composables/useToast'

const { toasts } = useToast()
</script>

<template>
  <div class="toast-host" role="status" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.tone}`"
      >
        <AppIcon
          :name="toast.tone === 'danger' ? 'alert' : toast.tone === 'success' ? 'check' : 'info'"
          :size="18"
        />
        <p>{{ toast.message }}</p>
        <button type="button" aria-label="Cerrar aviso" @click="dismissToast(toast.id)">
          <AppIcon name="close" :size="15" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-host {
  position: fixed;
  left: 50%;
  bottom: calc(20px + var(--safe-b));
  z-index: 120;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: min(480px, calc(100vw - 32px));
  transform: translateX(-50%);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 12px 12px 12px 14px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--surface) 94%, transparent);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  box-shadow: var(--shadow-lg);
  color: var(--text);
  font-size: 0.88rem;
  line-height: 1.4;
  pointer-events: auto;
}

.toast > :deep(svg) {
  margin-top: 1px;
  flex: none;
}

.toast--default > :deep(svg) {
  color: var(--accent);
}

.toast--success > :deep(svg) {
  color: var(--success);
}

.toast--danger > :deep(svg) {
  color: var(--danger);
}

.toast p {
  flex: 1;
}

.toast button {
  flex: none;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: var(--text-3);
}

.toast button:hover {
  background: var(--fill);
  color: var(--text);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity var(--dur) var(--ease),
    transform var(--dur) var(--ease);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
}

.toast-move {
  transition: transform var(--dur) var(--ease);
}
</style>
