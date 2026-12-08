import { config } from '../config.js'
import { analyzeDirectFile } from './directFile.js'
import { analyzeWithYtdlp } from './ytdlp.js'

/**
 * Punto de extensión del backend.
 *
 * - Modo servicio (por defecto): solo archivos directos de hosts autorizados.
 * - Modo local (LOCAL_MODE=true): yt-dlp resuelve plataformas con streams no
 *   cifrados. El servidor solo escucha en loopback y no se publica.
 */
export async function resolveMedia(target) {
  if (config.localMode) return analyzeWithYtdlp(target)
  return analyzeDirectFile(target)
}
