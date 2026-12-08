import { createApp } from './app.js'
import { config } from './config.js'

const app = createApp()

function onListen() {
  if (config.localMode) {
    console.log(`DonDownload local escuchando solo en http://127.0.0.1:${config.port}`)
    return
  }

  console.log(`DonDownload API escuchando en el puerto ${config.port}`)
  console.log(`Hosts permitidos: ${config.allowedHosts.join(', ')}`)
}

// En modo local se enlaza explícitamente a loopback: ni la red local puede
// alcanzar el servidor.
const server = config.localMode
  ? app.listen(config.port, '127.0.0.1', onListen)
  : app.listen(config.port, onListen)

function shutdown(signal) {
  console.log(`${signal} recibido: cerrando servidor…`)
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 8000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
