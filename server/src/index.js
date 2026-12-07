import { createApp } from './app.js'
import { config } from './config.js'

const app = createApp()

const server = app.listen(config.port, () => {
  console.log(`DonDownload API escuchando en el puerto ${config.port}`)
  console.log(`Hosts permitidos: ${config.allowedHosts.join(', ')}`)
})

function shutdown(signal) {
  console.log(`${signal} recibido: cerrando servidor…`)
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 8000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
