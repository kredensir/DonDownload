/**
 * Arranque del modo local.
 *
 * 1. Compila el frontend apuntando a la API del propio backend ("self").
 * 2. Arranca el servidor en modo LOCAL_MODE, escuchando solo en 127.0.0.1.
 * 3. Abre el navegador cuando /health responde.
 *
 * Uso: npm run local
 */

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const PORT = Number(process.env.PORT) || 8787
const URL_BASE = `http://127.0.0.1:${PORT}`

function run(command, args, env, label) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: ROOT, env, stdio: 'inherit', windowsHide: false })

    child.on('error', reject)
    child.on('exit', (code) => {
      if (code === 0) return resolve()
      reject(new Error(`${label} ha terminado con código ${code}.`))
    })
  })
}

function openBrowser(url) {
  const [command, args] =
    process.platform === 'win32'
      ? ['cmd', ['/c', 'start', '', url]]
      : process.platform === 'darwin'
        ? ['open', [url]]
        : ['xdg-open', [url]]

  spawn(command, args, { stdio: 'ignore', detached: true }).unref()
}

async function waitForHealth(timeoutMs = 60000) {
  const started = Date.now()

  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(`${URL_BASE}/health`, { cache: 'no-store' })
      if (response.ok) return true
    } catch {
      /* aún arrancando */
    }

    await new Promise((resolve) => setTimeout(resolve, 400))
  }

  return false
}

const ytdlp = [join(ROOT, '.tools', 'yt-dlp.exe'), join(ROOT, '.tools', 'yt-dlp')]

if (!ytdlp.some((path) => existsSync(path))) {
  console.error('')
  console.error('No se ha encontrado yt-dlp en .tools/.')
  console.error('Descárgalo de https://github.com/yt-dlp/yt-dlp/releases y guárdalo ahí')
  console.error('como yt-dlp.exe (Windows) o yt-dlp, junto con ffmpeg en')
  console.error('.tools/ffmpeg/<versión>/bin/ffmpeg.exe.')
  console.error('')
  process.exit(1)
}

const buildEnv = { ...process.env, VITE_API_BASE_URL: 'self' }

try {
  console.log('› Compilando el frontend…')
  await run(process.execPath, [join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], buildEnv, 'Vite')
  await run(process.execPath, [join(ROOT, 'scripts', 'postbuild.mjs')], buildEnv, 'Postbuild')
} catch (error) {
  console.error(`\n${error.message}`)
  process.exit(1)
}

console.log('› Arrancando el servidor local…')

const server = spawn(process.execPath, [join(ROOT, 'server', 'src', 'index.js')], {
  cwd: ROOT,
  env: {
    ...process.env,
    LOCAL_MODE: 'true',
    PORT: String(PORT),
    ALLOWED_ORIGINS: `${URL_BASE},http://localhost:${PORT}`,
    NODE_ENV: 'development',
  },
  stdio: 'inherit',
})

let closing = false

function shutdown(signal) {
  if (closing) return
  closing = true
  console.log(`\n${signal}: cerrando DonDownload…`)
  server.kill('SIGTERM')
  setTimeout(() => process.exit(0), 300).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
server.on('exit', (code) => process.exit(code ?? 0))

if (await waitForHealth()) {
  console.log(`\n✓ DonDownload local en ${URL_BASE}\n`)
  openBrowser(URL_BASE)
} else {
  console.error('\nEl servidor no ha respondido a tiempo. Revisa los mensajes de arriba.\n')
}
