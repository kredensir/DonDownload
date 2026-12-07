<script setup>
import LegalLayout from '@/components/LegalLayout.vue'
import { useSeo } from '@/composables/useSeo'
import { site } from '@/config/site'

const toc = [
  { id: 'objeto', label: 'Objeto y aceptación' },
  { id: 'requisitos', label: 'Requisitos de uso' },
  { id: 'uso-permitido', label: 'Uso permitido' },
  { id: 'conductas', label: 'Conductas prohibidas' },
  { id: 'propiedad', label: 'Propiedad intelectual' },
  { id: 'terceros', label: 'Servicios de terceros' },
  { id: 'retirada', label: 'Retirada de contenido' },
  { id: 'disponibilidad', label: 'Disponibilidad' },
  { id: 'garantias', label: 'Garantías' },
  { id: 'responsabilidad', label: 'Responsabilidad' },
  { id: 'indemnizacion', label: 'Indemnización' },
  { id: 'modificaciones', label: 'Cambios en los términos' },
  { id: 'ley', label: 'Legislación aplicable' },
]

useSeo({
  title: 'Términos de uso',
  description:
    'Condiciones de uso de DonDownload: contenido permitido, conductas prohibidas, propiedad intelectual, garantías y responsabilidad.',
  path: '/legal/terminos',
})
</script>

<template>
  <LegalLayout
    title="Términos de uso"
    label="Términos"
    intro="Estas condiciones regulan el acceso y uso de DonDownload. Al utilizar el servicio aceptas lo que se describe a continuación; si no estás de acuerdo, no uses la web."
    :toc="toc"
  >
    <h2 id="objeto">1. Objeto y aceptación</h2>
    <p>
      DonDownload es una herramienta web que permite analizar enlaces públicos, mostrar las
      calidades disponibles y facilitar la descarga de archivos de video o audio en los casos
      permitidos por estas condiciones. El servicio se presta «tal cual», sin promesa de
      disponibilidad de una fuente concreta.
    </p>
    <p>
      El acceso a la web implica la aceptación plena de estos términos y de la
      <RouterLink to="/legal/privacidad">política de privacidad</RouterLink> y la
      <RouterLink to="/legal/cookies">política de cookies</RouterLink>. Si utilizas el servicio en
      nombre de una organización, declaras tener facultades para aceptar estas condiciones en su
      nombre.
    </p>

    <h2 id="requisitos">2. Requisitos de uso</h2>
    <p>
      Debes tener capacidad legal para contratar y, si accedes desde un país con una edad mínima
      distinta, cumplir la edad exigida para el uso de servicios de internet. El servicio no está
      dirigido a menores de 14 años. Si eres menor, necesitas la autorización de tu representante
      legal.
    </p>

    <h2 id="uso-permitido">3. Uso permitido</h2>
    <p>Puedes utilizar DonDownload únicamente para descargar:</p>
    <ul>
      <li>Contenido del que eres autor o titular de los derechos.</li>
      <li>Contenido publicado con licencias abiertas que permitan la descarga y el uso previsto.</li>
      <li>Contenido de dominio público.</li>
      <li>Contenido para el que dispones de permiso expreso y verificable del titular.</li>
    </ul>
    <p>
      Eres el único responsable de comprobar, antes de descargar, que tu uso está amparado por la
      ley, por la licencia del contenido y por las condiciones de la plataforma de origen.
    </p>

    <h2 id="conductas">4. Conductas prohibidas</h2>
    <p>Queda expresamente prohibido:</p>
    <ul>
      <li>
        Descargar o intentar descargar contenido protegido por medidas tecnológicas de protección,
        contenido privado, contenido de pago o material al que no tengas derecho de acceso.
      </li>
      <li>Eludir, desactivar o sortear cualquier medida de protección, control de acceso o límite técnico.</li>
      <li>
        Utilizar el servicio para infringir derechos de autor, marcas, derechos de imagen o cualquier
        otro derecho de terceros.
      </li>
      <li>
        Revender, sublicenciar, redistribuir o explotar comercialmente el servicio sin autorización
        escrita.
      </li>
      <li>
        Realizar extracción automatizada masiva, sobrecargar la infraestructura, introducir código
        malicioso o intentar acceder a sistemas no autorizados.
      </li>
      <li>
        Suplantar la identidad de otra persona o utilizar el servicio de forma que induzca a error
        sobre la titularidad del contenido.
      </li>
      <li>
        Utilizar el servicio desde una jurisdicción en la que su uso no esté permitido o vulnere
        normas locales.
      </li>
    </ul>
    <p>
      El incumplimiento de estas prohibiciones faculta a DonDownload para bloquear el acceso,
      limitar solicitudes o dejar de procesar determinados enlaces, sin perjuicio de las acciones
      legales que correspondan.
    </p>

    <h2 id="propiedad">5. Propiedad intelectual</h2>
    <p>
      El nombre, el logotipo, el diseño, el código y los textos de DonDownload son propiedad de sus
      titulares y están protegidos por la normativa de propiedad intelectual e industrial. No se
      concede ninguna licencia sobre ellos salvo la necesaria para usar la web conforme a estas
      condiciones.
    </p>
    <p>
      DonDownload <strong>no adquiere ningún derecho</strong> sobre el contenido que analizas o
      descargas. La titularidad sigue correspondiendo a sus autores o derechohabientes. Tampoco
      almacenamos copias del contenido en nuestros servidores.
    </p>

    <h2 id="terceros">6. Servicios y contenido de terceros</h2>
    <p>
      La web puede interactuar con plataformas de terceros para consultar metadatos o preparar un
      archivo. Esas plataformas tienen sus propias condiciones de uso y políticas de privacidad, que
      debes respetar. DonDownload no controla ni garantiza la disponibilidad, exactitud o legalidad
      del contenido alojado por terceros.
    </p>
    <p>
      La mención de una plataforma no implica afiliación, patrocinio ni respaldo. Si una fuente
      retira un contenido o cambia sus condiciones, el servicio puede dejar de funcionar para esa
      fuente sin previo aviso.
    </p>

    <h2 id="retirada">7. Retirada de contenido</h2>
    <p>
      Los titulares de derechos pueden solicitar que dejemos de procesar un enlace concreto. El
      procedimiento, los requisitos de la notificación y los plazos de respuesta se describen en
      nuestra <RouterLink to="/legal/dmca">política de copyright y retirada</RouterLink>. Nos
      reservamos el derecho de eliminar o bloquear enlaces y de aplicar una política de reincidencia.
    </p>

    <h2 id="disponibilidad">8. Disponibilidad y cambios</h2>
    <p>
      El servicio es gratuito y se ofrece según disponibilidad. Podemos modificar, suspender o
      interrumpir total o parcialmente la web por mantenimiento, motivos de seguridad, cambios
      técnicos o requerimientos legales. No garantizamos la continuidad ni la conservación de
      historiales locales, que dependen de tu navegador.
    </p>
    <p>
      Podemos establecer límites de uso razonables para proteger la infraestructura y evitar abusos,
      incluidos límites por dirección IP o por periodo de tiempo.
    </p>

    <h2 id="garantias">9. Exclusión de garantías</h2>
    <p>
      En la máxima medida permitida por la ley, el servicio se proporciona «tal cual» y «según
      disponibilidad», sin garantías de ningún tipo, expresas o implícitas, incluidas las de
      comerciabilidad, idoneidad para un fin concreto, exactitud o no infracción. No garantizamos
      que el servicio sea ininterrumpido, seguro o libre de errores, ni que los archivos generados
      sean compatibles con todos los dispositivos.
    </p>

    <h2 id="responsabilidad">10. Limitación de responsabilidad</h2>
    <p>
      DonDownload no será responsable de daños indirectos, incidentales, especiales, consecuentes o
      punitivos, ni de la pérdida de datos, beneficios o reputación, derivados del uso o de la
      imposibilidad de uso del servicio. Tampoco responde del uso que hagas del contenido descargado
      ni de las reclamaciones de terceros derivadas de ese uso.
    </p>
    <p>
      Nada en estas condiciones excluye o limita la responsabilidad que no pueda excluirse conforme a
      la legislación aplicable, en particular los derechos imperativos reconocidos a consumidores y
      usuarios.
    </p>

    <h2 id="indemnizacion">11. Indemnización</h2>
    <p>
      Te comprometes a mantener indemne a DonDownload frente a reclamaciones, sanciones, daños y
      gastos razonables (incluidos honorarios de abogados) que se deriven de tu uso del servicio
      contrario a estas condiciones o a la ley, o de la infracción de derechos de terceros.
    </p>

    <h2 id="modificaciones">12. Cambios en los términos</h2>
    <p>
      Podemos actualizar estos términos para reflejar cambios legales, técnicos o de negocio.
      Publicaremos la versión vigente con su fecha de actualización y, cuando el cambio sea
      sustancial, lo destacaremos en la web. El uso continuado del servicio después de la entrada en
      vigor implica la aceptación de la nueva versión.
    </p>

    <h2 id="ley">13. Legislación aplicable y resolución de conflictos</h2>
    <p>
      Estas condiciones se rigen por la legislación aplicable en el domicilio del prestador del
      servicio, sin perjuicio de las normas imperativas que protejan a los consumidores en su lugar
      de residencia. Antes de acudir a los tribunales, te pedimos que nos contactes para intentar
      resolver la controversia de forma amistosa.
    </p>
    <p>
      Si resides en un Estado miembro de la Unión Europea, puedes acudir a los organismos de
      resolución alternativa de litigios de consumo que resulten competentes.
    </p>

    <h2 id="contacto">14. Contacto</h2>
    <p>
      Para cualquier consulta sobre estos términos, escríbenos a
      <a :href="`mailto:${site.emails.legal}`">{{ site.emails.legal }}</a>.
    </p>
  </LegalLayout>
</template>
