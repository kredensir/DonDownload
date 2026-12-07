import { reactive } from 'vue'

let seed = 0

export const toasts = reactive([])

/**
 * @param {string} message
 * @param {{ tone?: 'default' | 'success' | 'danger', timeout?: number }} options
 */
export function pushToast(message, options = {}) {
  const id = ++seed
  const timeout = options.timeout ?? 3800

  toasts.push({ id, message, tone: options.tone ?? 'default' })

  if (timeout > 0) {
    window.setTimeout(() => dismissToast(id), timeout)
  }

  return id
}

export function dismissToast(id) {
  const index = toasts.findIndex((toast) => toast.id === id)
  if (index !== -1) toasts.splice(index, 1)
}

export function useToast() {
  return { toasts, pushToast, dismissToast }
}
