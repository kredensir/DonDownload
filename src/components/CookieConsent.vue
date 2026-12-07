<script setup>
import { onMounted, ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import { pushToast } from '@/composables/useToast'

const STORAGE_KEY = 'dd-consent-v1'

const visible = ref(false)

onMounted(() => {
  try {
    if (!localStorage.getItem(STORAGE_KEY)) visible.value = true
  } catch {
    visible.value = false
  }
})

function decide(analytics) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ essential: true, analytics, version: 1, date: new Date().toISOString() }),
    )
  } catch {
    /* almacenamiento no disponible */
  }

  visible.value = false
  pushToast(
    analytics ? 'Preferencias guardadas. Gracias por tu confianza.' : 'Solo usaremos lo esencial.',
    { tone: 'success' },
  )
}
</script>

<template>
  <Transition name="consent">
    <aside v-if="visible" class="consent" aria-labelledby="consent-title">
      <div class="consent__body">
        <span class="consent__icon"><AppIcon name="shield" :size="18" /></span>
        <div>
          <h2 id="consent-title" class="consent__title">Cookies, lo justo</h2>
          <p class="consent__text">
            Solo lo necesario para recordar tus preferencias. La analítica es opcional y nunca
            compartimos datos con anunciantes.
            <RouterLink to="/legal/cookies">Ver política</RouterLink>.
          </p>
        </div>
      </div>
      <div class="consent__actions">
        <button type="button" class="btn btn--secondary btn--sm" @click="decide(false)">
          Solo esenciales
        </button>
        <button type="button" class="btn btn--primary btn--sm" @click="decide(true)">
          Aceptar todo
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.consent {
  position: fixed;
  left: 50%;
  bottom: calc(16px + var(--safe-b));
  z-index: 110;
  width: min(680px, calc(100vw - 32px));
  transform: translateX(-50%);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 20px;
  padding: 16px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--surface) 96%, transparent);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  box-shadow: var(--shadow-lg);
}

.consent__body {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1 1 340px;
}

.consent__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  background: var(--success-soft);
  color: var(--success);
}

.consent__title {
  font-family: var(--font-sans);
  font-size: 0.92rem;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.consent__text {
  margin-top: 3px;
  color: var(--text-2);
  font-size: 0.82rem;
  line-height: 1.5;
}

.consent__actions {
  display: flex;
  gap: 8px;
  flex: none;
  margin-left: auto;
}

.consent-enter-active,
.consent-leave-active {
  transition:
    opacity var(--dur) var(--ease),
    transform var(--dur) var(--ease);
}

.consent-enter-from,
.consent-leave-to {
  opacity: 0;
  transform: translate(-50%, 20px);
}

@media (max-width: 600px) {
  .consent {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 14px;
  }

  .consent__body {
    flex: 0 0 auto;
    gap: 10px;
  }

  .consent__icon {
    width: 30px;
    height: 30px;
    border-radius: 9px;
  }

  .consent__text {
    font-size: 0.8rem;
  }

  .consent__actions {
    margin-left: 0;
  }

  .consent__actions .btn {
    flex: 1;
  }
}
</style>
