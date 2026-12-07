import { ref, watch } from 'vue'

const STORAGE_KEY = 'dd-theme'
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

function initialTheme() {
  if (typeof document === 'undefined') return 'light'
  const fromDom = document.documentElement.dataset.theme
  if (fromDom === 'light' || fromDom === 'dark') return fromDom
  return media?.matches ? 'dark' : 'light'
}

const theme = ref(initialTheme())

function apply(value) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = value
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', value === 'dark' ? '#000000' : '#f2f2f7')
}

apply(theme.value)

watch(theme, (value) => {
  apply(value)
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    /* almacenamiento no disponible */
  }
})

media?.addEventListener('change', (event) => {
  let stored = null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {
    /* noop */
  }
  if (!stored) theme.value = event.matches ? 'dark' : 'light'
})

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  return { theme, toggleTheme }
}
