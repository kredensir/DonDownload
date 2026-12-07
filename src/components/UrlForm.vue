<script setup>
import { ref } from 'vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'submit', 'paste-error'])

const input = ref(null)

function onInput(event) {
  emit('update:modelValue', event.target.value)
}

function onSubmit() {
  emit('submit')
}

async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText()
    if (!text) throw new Error('empty')
    emit('update:modelValue', text.trim())
    input.value?.focus()
  } catch {
    emit('paste-error')
  }
}

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <form class="urlform" novalidate @submit.prevent="onSubmit">
    <div class="urlform__field" :class="{ 'is-invalid': error }">
      <span class="urlform__leading"><AppIcon name="link" :size="19" /></span>
      <label class="sr-only" for="media-url">Enlace del video o audio</label>
      <input
        id="media-url"
        ref="input"
        :value="modelValue"
        class="urlform__input"
        type="url"
        inputmode="url"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        placeholder="Pega un enlace de video o audio"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? 'media-url-error' : 'media-url-hint'"
        @input="onInput"
      />
      <button type="button" class="urlform__paste" @click="pasteFromClipboard">
        <AppIcon name="clipboard" :size="15" />
        <span>Pegar</span>
      </button>
    </div>

    <button type="submit" class="btn btn--primary urlform__submit" :disabled="loading">
      <span v-if="loading" class="spinner" aria-hidden="true" />
      <AppIcon v-else name="bolt" :size="18" />
      {{ loading ? 'Analizando…' : 'Analizar' }}
    </button>

    <div class="urlform__messages">
      <p v-if="error" id="media-url-error" class="field__error" role="alert">
        <AppIcon name="alert" :size="15" />
        {{ error }}
      </p>
      <p v-else id="media-url-hint" class="field__hint">
        Solo contenido propio, autorizado o de dominio público. Nada de contenido privado o de pago.
      </p>
    </div>
  </form>
</template>

<style scoped>
.urlform {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.urlform__field {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 300px;
  min-height: 56px;
  padding: 0 8px 0 14px;
  border: 1px solid var(--separator);
  border-radius: var(--radius-md);
  background: var(--surface-2);
  transition:
    border-color var(--dur-fast) var(--ease),
    box-shadow var(--dur-fast) var(--ease),
    background var(--dur-fast) var(--ease);
}

.urlform__field:focus-within {
  border-color: var(--accent);
  background: var(--surface);
  box-shadow: 0 0 0 4px var(--accent-soft);
}

.urlform__field.is-invalid {
  border-color: var(--danger);
}

.urlform__field.is-invalid:focus-within {
  box-shadow: 0 0 0 4px var(--danger-soft);
}

.urlform__leading {
  display: grid;
  place-items: center;
  color: var(--text-3);
  flex: none;
}

.urlform__input {
  flex: 1;
  min-width: 0;
  height: 54px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text);
  font-size: 1rem;
  letter-spacing: -0.005em;
}

.urlform__input::placeholder {
  color: var(--text-3);
}

.urlform__input:focus {
  outline: none;
}

.urlform__paste {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  min-height: 34px;
  padding: 0 11px;
  border-radius: var(--radius-xs);
  background: var(--fill);
  color: var(--text-2);
  font-size: 0.8rem;
  font-weight: 600;
  transition:
    background var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease);
}

.urlform__paste:hover {
  background: var(--fill-2);
  color: var(--text);
}

.urlform__submit {
  flex: none;
  min-height: 56px;
  padding-inline: 26px;
  border-radius: var(--radius-md);
}

.spinner {
  width: 17px;
  height: 17px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.urlform__messages {
  flex: 1 1 100%;
  min-height: 20px;
  padding-inline: 4px;
}

@media (max-width: 620px) {
  .urlform__field {
    flex-basis: 100%;
  }

  .urlform__submit {
    width: 100%;
  }

  .urlform__paste span {
    display: none;
  }
}
</style>
