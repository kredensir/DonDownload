<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
})

const FILLED = new Set(['play', 'dot'])

const PATHS = {
  download: ['M12 3.5v11.4', 'M7.4 10.4 12 15l4.6-4.6', 'M4.5 19.5h15'],
  link: [
    'M10.6 13.4a4.5 4.5 0 0 0 6.4 0l2-2a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1',
    'M13.4 10.6a4.5 4.5 0 0 0-6.4 0l-2 2a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1',
  ],
  clipboard: [
    'M9 4.6h6',
    'M9 3h6v3.2H9z',
    'M8 4.6H6.6A1.6 1.6 0 0 0 5 6.2v13.2A1.6 1.6 0 0 0 6.6 21h10.8a1.6 1.6 0 0 0 1.6-1.6V6.2a1.6 1.6 0 0 0-1.6-1.6H16',
  ],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  check: ['M5 12.6 9.6 17 19 7.2'],
  'chevron-down': ['m6 9 6 6 6-6'],
  'chevron-right': ['m9 6 6 6-6 6'],
  'arrow-right': ['M4 12h15', 'm13.5 6 6 6-6 6'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  sun: [
    'M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z',
    'M12 2.4v2',
    'M12 19.6v2',
    'M2.4 12h2',
    'M19.6 12h2',
    'm5.2 5.2 1.4 1.4',
    'm17.4 17.4 1.4 1.4',
    'm18.8 5.2-1.4 1.4',
    'm6.6 17.4-1.4 1.4',
  ],
  moon: ['M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8 8.6 8.6 0 1 0 20.2 14.6Z'],
  shield: [
    'M12 3 5 6v5.6c0 4.4 2.9 7.4 7 9.4 4.1-2 7-5 7-9.4V6l-7-3Z',
    'm9 11.8 2.1 2.2 4-4.2',
  ],
  lock: [
    'M6.5 10.5h11A1.5 1.5 0 0 1 19 12v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z',
    'M8.6 10.5V8a3.4 3.4 0 0 1 6.8 0v2.5',
  ],
  bolt: ['M13.2 2.5 5.2 13.6h5.5L9.9 21.5l8.1-11.3h-5.6l.8-7.7Z'],
  music: [
    'M9 18V6.6l10-2.1V16',
    'M6.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    'M16.5 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  ],
  video: ['M3.6 6.4h16.8v11.2H3.6z', 'M10 9.4v5.2l4.4-2.6L10 9.4Z'],
  play: ['M9.2 6.4v11.2L18 12 9.2 6.4Z'],
  alert: [
    'M10.3 4 2.7 17.1A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.9L13.7 4a2 2 0 0 0-3.4 0Z',
    'M12 9v4.2',
    'M12 16.6h.01',
  ],
  info: ['M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2Z', 'M12 11v5.4', 'M12 7.6h.01'],
  mail: ['M3.6 5.6h16.8v12.8H3.6z', 'm4.4 6.6 7.6 5.6 7.6-5.6'],
  globe: [
    'M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2Z',
    'M3.6 12h16.8',
    'M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z',
  ],
  external: [
    'M14 4h6v6',
    'M20 4 10.5 13.5',
    'M18 14v4.4A1.6 1.6 0 0 1 16.4 20H5.6A1.6 1.6 0 0 1 4 18.4V7.6A1.6 1.6 0 0 1 5.6 6H10',
  ],
  sparkle: [
    'M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18l-1.8-5.4L4.7 10.8 10.2 9 12 3.5Z',
    'M18.6 16.4l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z',
  ],
  scale: [
    'M12 4v16',
    'M6 7h12',
    'm6 7-2.6 6h5.2L6 7Z',
    'm18 7 2.6 6h-5.2L18 7Z',
    'M8 20h8',
  ],
  file: ['M6 3.5h7.5L19 9v11.5H6z', 'M13.5 3.5V9H19', 'M9 13h6', 'M9 16.5h4'],
}

const paths = computed(() => PATHS[props.name] ?? PATHS.info)
const filled = computed(() => FILLED.has(props.name))
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    :stroke="filled ? 'none' : 'currentColor'"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(d, index) in paths" :key="index" :d="d" />
  </svg>
</template>
