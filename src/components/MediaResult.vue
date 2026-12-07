<script setup>
import { computed, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import QualityList from '@/components/QualityList.vue'
import { formatBytes, formatDuration } from '@/utils/format'

const props = defineProps({
  media: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  progress: { type: Number, default: 0 },
  status: { type: String, default: '' },
})

const emit = defineEmits(['reset', 'download'])

const tab = ref('video')
const selectedId = ref('')
const rights = ref(false)

const videoFormats = computed(() =>
  props.media.formats
    .filter((format) => format.kind === 'video')
    .slice()
    .sort((a, b) => (b.height ?? 0) - (a.height ?? 0)),
)

const audioFormats = computed(() =>
  props.media.formats
    .filter((format) => format.kind === 'audio')
    .slice()
    .sort((a, b) => b.bitrateKbps - a.bitrateKbps),
)

const visibleFormats = computed(() => (tab.value === 'video' ? videoFormats.value : audioFormats.value))

const selectedFormat = computed(
  () => props.media.formats.find((format) => format.id === selectedId.value) ?? null,
)

const canDownload = computed(() => Boolean(selectedFormat.value) && rights.value && !props.busy)

const summary = computed(() => {
  const format = selectedFormat.value
  if (!format) return ''
  const size = format.approxBytes ? ` · ~${formatBytes(format.approxBytes)}` : ''
  return `${format.label} · ${format.container.toUpperCase()}${size}`
})

const qualityLabel = computed(() => {
  const total = props.media.formats.length
  return `${total} ${total === 1 ? 'calidad' : 'calidades'}`
})

const containerLabel = computed(() => {
  const unique = [...new Set(props.media.formats.map((format) => format.container.toUpperCase()))]
  return unique.join(' / ')
})

watch(
  () => props.media.id,
  () => {
    rights.value = false
    tab.value = videoFormats.value.length > 0 ? 'video' : 'audio'
    const pool = videoFormats.value.length > 0 ? videoFormats.value : audioFormats.value
    selectedId.value = (pool.find((format) => format.recommended) ?? pool[0])?.id ?? ''
  },
  { immediate: true },
)

watch(tab, () => {
  const pool = visibleFormats.value
  if (!pool.some((format) => format.id === selectedId.value)) {
    selectedId.value = (pool.find((format) => format.recommended) ?? pool[0])?.id ?? ''
  }
})
</script>

<template>
  <section class="result card card--pad card--raised" aria-label="Resultado del análisis">
    <div class="result__head">
      <div
        class="thumb"
        :style="{ '--thumb-accent': media.source.color }"
        aria-hidden="true"
      >
        <span class="thumb__glow" />
        <span class="thumb__play"><AppIcon name="play" :size="22" /></span>
        <span v-if="media.durationSeconds" class="thumb__duration">
          {{ formatDuration(media.durationSeconds) }}
        </span>
      </div>

      <div class="result__meta">
        <div class="result__source">
          <span class="result__dot" :style="{ background: media.source.color }" />
          {{ media.source.name }}
          <span class="badge badge--sep">·</span>
          <span class="tiny muted">{{ media.domain }}</span>
        </div>
        <h2 class="result__title">{{ media.title }}</h2>
        <p class="result__subtitle">
          {{ media.subtitle }}
          <template v-if="media.durationSeconds"> · {{ formatDuration(media.durationSeconds) }}</template>
        </p>
        <div class="result__badges">
          <span class="badge">{{ qualityLabel }}</span>
          <span class="badge">{{ containerLabel }}</span>
          <span class="badge badge--success">
            <AppIcon name="shield" :size="12" />
            Enlace verificado
          </span>
        </div>
      </div>

      <button type="button" class="icon-btn result__close" aria-label="Cerrar resultado" @click="emit('reset')">
        <AppIcon name="close" :size="18" />
      </button>
    </div>

    <div v-if="media.demo" class="demo-note">
      <AppIcon name="info" :size="17" />
      <p>
        <strong>Modo demo.</strong> Calidades de ejemplo. Conecta
        <code>VITE_API_BASE_URL</code> para resolver enlaces reales.
      </p>
    </div>

    <div class="result__section">
      <div class="result__section-head">
        <h3 class="result__section-title">Elige la calidad</h3>
        <div class="segmented" role="tablist" aria-label="Tipo de archivo">
          <button
            v-if="videoFormats.length"
            type="button"
            role="tab"
            class="segmented__item"
            :aria-selected="tab === 'video'"
            @click="tab = 'video'"
          >
            <AppIcon name="video" :size="15" />
            Video
            <span class="segmented__count">{{ videoFormats.length }}</span>
          </button>
          <button
            v-if="audioFormats.length"
            type="button"
            role="tab"
            class="segmented__item"
            :aria-selected="tab === 'audio'"
            @click="tab = 'audio'"
          >
            <AppIcon name="music" :size="15" />
            Audio
            <span class="segmented__count">{{ audioFormats.length }}</span>
          </button>
        </div>
      </div>

      <QualityList
        v-model="selectedId"
        :formats="visibleFormats"
        :legend="tab === 'video' ? 'Calidades de video' : 'Calidades de audio'"
      />
    </div>

    <div class="result__footer">
      <label class="rights">
        <input v-model="rights" type="checkbox" class="rights__input" />
        <span class="rights__text">
          Confirmo que soy titular de este contenido o tengo autorización suficiente para
          descargarlo.
          <RouterLink to="/legal/terminos" class="rights__link">Más información</RouterLink>
        </span>
      </label>

      <div class="result__actions">
        <p class="result__summary">
          <template v-if="summary">{{ summary }}</template>
          <template v-else>Selecciona una calidad</template>
        </p>
        <button
          type="button"
          class="btn btn--primary btn--lg result__download"
          :disabled="!canDownload"
          @click="selectedFormat && emit('download', selectedFormat)"
        >
          <AppIcon name="download" :size="19" />
          <span v-if="busy">Preparando…</span>
          <span v-else-if="selectedFormat">Descargar {{ selectedFormat.label }}</span>
          <span v-else>Descargar</span>
        </button>
      </div>

      <div v-if="busy" class="progress" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
        <div class="progress__head">
          <span>{{ status || 'Preparando la descarga…' }}</span>
          <span>{{ progress }}%</span>
        </div>
        <div class="progress__track">
          <div class="progress__fill" :style="{ width: `${progress}%` }" />
        </div>
      </div>

      <p v-if="!rights" class="result__hint">
        Marca la casilla para habilitar la descarga.
      </p>
    </div>
  </section>
</template>

<style scoped>
.result {
  display: grid;
  gap: 22px;
  animation: fade-up var(--dur-slow) var(--ease-out) both;
}

.result__head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.thumb {
  position: relative;
  display: grid;
  place-items: center;
  width: 116px;
  aspect-ratio: 16 / 10;
  flex: none;
  overflow: hidden;
  border-radius: var(--radius-sm);
  background:
    linear-gradient(145deg, color-mix(in srgb, var(--thumb-accent) 88%, #ffffff), color-mix(in srgb, var(--thumb-accent) 55%, #101014));
  color: #fff;
}

.thumb__glow {
  position: absolute;
  inset: -40% -20% auto auto;
  width: 90%;
  height: 140%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.45), transparent 65%);
}

.thumb__play {
  position: relative;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(10, 10, 12, 0.28);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding-left: 3px;
}

.thumb__duration {
  position: absolute;
  right: 6px;
  bottom: 6px;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(10, 10, 12, 0.7);
  font-size: 0.66rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.result__meta {
  display: grid;
  gap: 4px;
  min-width: 0;
  flex: 1;
}

.result__source {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-2);
  font-size: 0.79rem;
  font-weight: 550;
}

.result__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}

.result__title {
  font-size: clamp(1.1rem, 2.4vw, 1.35rem);
  letter-spacing: -0.025em;
  overflow-wrap: anywhere;
}

.result__subtitle {
  color: var(--text-3);
  font-size: 0.83rem;
}

.result__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.result__close {
  flex: none;
  margin: -6px -6px 0 0;
}

.demo-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--warning-soft);
  color: var(--warning);
  font-size: 0.82rem;
  line-height: 1.5;
}

.demo-note > :deep(svg) {
  flex: none;
  margin-top: 2px;
}

.demo-note code {
  padding: 1px 5px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--warning) 12%, transparent);
  font-family: ui-monospace, "SF Mono", Consolas, monospace;
  font-size: 0.86em;
}

.result__section {
  display: grid;
  gap: 12px;
}

.result__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.result__section-title {
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-3);
}

.result__footer {
  display: grid;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid var(--separator);
}

.rights {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 13px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  cursor: pointer;
}

.rights__input {
  width: 18px;
  height: 18px;
  margin: 2px 0 0;
  flex: none;
  accent-color: var(--accent);
  cursor: pointer;
}

.rights__text {
  color: var(--text-2);
  font-size: 0.82rem;
  line-height: 1.5;
}

.rights__link {
  font-weight: 550;
  white-space: nowrap;
}

.result__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.result__summary {
  color: var(--text-2);
  font-size: 0.86rem;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}

.result__download {
  margin-left: auto;
}

.progress {
  display: grid;
  gap: 7px;
}

.progress__head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-2);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
}

.progress__track {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--fill);
}

.progress__fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 55%, #ffffff));
  transition: width var(--dur) var(--ease);
}

.result__hint {
  color: var(--text-3);
  font-size: 0.76rem;
}

@media (max-width: 620px) {
  .thumb {
    width: 85px;
  }

  .result__badges .badge:nth-child(2) {
    display: none;
  }

  .result__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .result__download {
    width: 100%;
    margin-left: 0;
  }

  .result__summary {
    text-align: center;
  }
}

@media (max-width: 420px) {
  .thumb {
    display: none;
  }
}
</style>
