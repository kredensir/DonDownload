<script setup>
import LegalLayout from '@/components/LegalLayout.vue'
import { useSeo } from '@/composables/useSeo'
import { site } from '@/config/site'

const toc = [
  { id: 'que-son', label: 'Qué son' },
  { id: 'que-usamos', label: 'Qué almacenamos' },
  { id: 'analitica', label: 'Analítica' },
  { id: 'terceros', label: 'Terceros' },
  { id: 'gestion', label: 'Cómo gestionarlas' },
  { id: 'cambios', label: 'Cambios' },
]

useSeo({
  title: 'Política de cookies',
  description:
    'Detalle de las cookies y del almacenamiento local que utiliza DonDownload, su finalidad y cómo puedes gestionarlas o retirar tu consentimiento.',
  path: '/legal/cookies',
})
</script>

<template>
  <LegalLayout
    title="Política de cookies"
    label="Cookies"
    intro="DonDownload usa lo mínimo para funcionar. Aquí tienes el detalle de cada almacenamiento, para qué sirve y cómo puedes borrarlo."
    :toc="toc"
  >
    <h2 id="que-son">1. Qué son las cookies y el almacenamiento local</h2>
    <p>
      Una cookie es un pequeño archivo que un sitio guarda en tu dispositivo. El almacenamiento local
      (<em>localStorage</em>) funciona de forma parecida, pero no viaja en cada petición al servidor.
      Usamos ambos para recordar preferencias y mantener la seguridad del servicio.
    </p>

    <h2 id="que-usamos">2. Qué almacenamos</h2>
    <table>
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Tipo</th>
          <th>Finalidad</th>
          <th>Duración</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>dd-theme</code></td>
          <td>Local, esencial</td>
          <td>Recordar si prefieres tema claro u oscuro.</td>
          <td>Hasta que borres los datos</td>
        </tr>
        <tr>
          <td><code>dd-consent-v1</code></td>
          <td>Local, esencial</td>
          <td>Guardar tu decisión sobre esta política y no volver a preguntarte.</td>
          <td>Hasta que borres los datos</td>
        </tr>
        <tr>
          <td><code>dd-recent-v1</code></td>
          <td>Local, funcional</td>
          <td>Mostrar los últimos enlaces que has analizado en este navegador.</td>
          <td>Hasta que borres los datos</td>
        </tr>
      </tbody>
    </table>
    <p>
      Estos almacenamientos son estrictamente necesarios o funcionales y no permiten identificarte
      personalmente ni rastrearte por otros sitios. No requieren consentimiento previo porque su
      uso es imprescindible para prestar el servicio que solicitas o para recordar una preferencia
      que tú has elegido.
    </p>

    <h2 id="analitica">3. Analítica opcional</h2>
    <p>
      No instalamos cookies publicitarias ni de seguimiento entre sitios. Si en el futuro activamos
      una analítica propia o respetuosa con la privacidad, solo se cargará después de que aceptes
      expresamente en el aviso de cookies. Puedes rechazarla y el servicio seguirá funcionando
      igual.
    </p>
    <p>
      La analítica, si se activa, se usaría de forma agregada para saber qué páginas se visitan y
      detectar errores. No se utiliza para elaborar perfiles comerciales ni se comparte con
      anunciantes.
    </p>

    <h2 id="terceros">4. Servicios de terceros</h2>
    <p>
      Al analizar un enlace, nuestro servicio puede consultar la plataforma de origen. Esa plataforma
      puede aplicar sus propias cookies si interactúas directamente con ella, algo ajeno a
      DonDownload. Te recomendamos revisar sus políticas antes de iniciar sesión o reproducir
      contenido allí.
    </p>

    <h2 id="gestion">5. Cómo gestionar o retirar tu consentimiento</h2>
    <ul>
      <li>
        Puedes borrar el almacenamiento local desde la configuración de tu navegador: normalmente en
        «Privacidad» o «Datos de sitios».
      </li>
      <li>
        Si borras <code>dd-consent-v1</code>, volveremos a mostrarte el aviso la próxima vez que
        entres y podrás elegir de nuevo.
      </li>
      <li>
        El modo de navegación privada elimina estos datos al cerrar la ventana, aunque también
        perderás tus preferencias.
      </li>
      <li>
        Bloquear todo el almacenamiento puede afectar al funcionamiento de la web, por ejemplo al
        recordar el tema o tus enlaces recientes.
      </li>
    </ul>

    <h2 id="cambios">6. Cambios en esta política</h2>
    <p>
      Actualizaremos esta página si cambiamos los almacenamientos utilizados o su finalidad. La fecha
      de la última revisión aparece siempre al principio del documento. Para cualquier duda, escribe
      a <a :href="`mailto:${site.emails.privacy}`">{{ site.emails.privacy }}</a>.
    </p>
  </LegalLayout>
</template>
