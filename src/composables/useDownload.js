import { ref } from 'vue'
import { requestDownload } from '@/services/resolver'
import { pushToast } from '@/composables/useToast'

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms))

function saveFile({ blob, url, filename }) {
  const href = blob ? URL.createObjectURL(blob) : url
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.rel = 'noopener'
  if (!blob) link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  link.remove()
  if (blob) window.setTimeout(() => URL.revokeObjectURL(href), 4000)
}

/**
 * Prepara y lanza una descarga mostrando progreso mientras el servicio
 * genera el archivo.
 */
export function useDownload() {
  const busy = ref(false)
  const progress = ref(0)
  const message = ref('')

  async function start(media, format) {
    if (busy.value) return

    busy.value = true
    progress.value = 8
    message.value = 'Comprobando disponibilidad…'

    try {
      await wait(320)
      progress.value = 38
      message.value = `Preparando ${format.label}…`

      await wait(360)
      progress.value = 68
      message.value = 'Generando el archivo…'

      const file = await requestDownload(media, format)

      progress.value = 100
      message.value = 'Descarga lista'

      saveFile(file)

      pushToast(
        file.demo
          ? 'Modo demo: se ha descargado un manifiesto de ejemplo, no el contenido.'
          : 'Descarga iniciada. Revisa tu carpeta de descargas.',
        { tone: file.demo ? 'default' : 'success' },
      )
    } catch (error) {
      progress.value = 0
      message.value = ''
      pushToast(error?.message || 'No se ha podido preparar la descarga.', { tone: 'danger' })
    } finally {
      await wait(650)
      busy.value = false
      progress.value = 0
      message.value = ''
    }
  }

  return { busy, progress, message, start }
}
