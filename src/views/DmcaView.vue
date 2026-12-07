<script setup>
import LegalLayout from '@/components/LegalLayout.vue'
import { useSeo } from '@/composables/useSeo'
import { site } from '@/config/site'

const toc = [
  { id: 'posicion', label: 'Nuestra posición' },
  { id: 'notificar', label: 'Cómo notificar' },
  { id: 'requisitos', label: 'Requisitos del aviso' },
  { id: 'envio', label: 'Dónde enviarlo' },
  { id: 'proceso', label: 'Qué ocurre después' },
  { id: 'contra', label: 'Contra-notificación' },
  { id: 'reincidencia', label: 'Reincidencia' },
  { id: 'marcas', label: 'Marcas y otros derechos' },
]

useSeo({
  title: 'Copyright y retirada de contenido',
  description:
    'Procedimiento de notificación y retirada de contenido de DonDownload para titulares de derechos, con requisitos, plazos y contra-notificación.',
  path: '/legal/dmca',
})
</script>

<template>
  <LegalLayout
    title="Copyright y retirada de contenido"
    label="Copyright"
    intro="Respetamos los derechos de autor. Si eres titular y crees que un enlace procesado por DonDownload infringe tus derechos, aquí tienes cómo avisarnos y qué haremos."
    :toc="toc"
  >
    <h2 id="posicion">1. Nuestra posición</h2>
    <p>
      DonDownload <strong>no aloja, reproduce ni distribuye</strong> archivos audiovisuales. Somos
      una herramienta que consulta metadatos de enlaces públicos y facilita la descarga en los casos
      permitidos por nuestros términos. No eludimos medidas tecnológicas de protección ni accedemos a
      contenido privado o de pago.
    </p>
    <p>
      Aun así, colaboramos con titulares y autoridades. Si un enlace concreto infringe derechos,
      dejaremos de procesarlo lo antes posible y aplicaremos medidas frente a reincidencias.
    </p>

    <h2 id="notificar">2. Cómo notificar una infracción</h2>
    <p>
      Envía una notificación escrita y firmada a
      <a :href="`mailto:${site.emails.dmca}`">{{ site.emails.dmca }}</a> con el asunto
      «Retirada de contenido». Te pedimos que incluyas toda la información necesaria para que
      podamos identificar el enlace y valorar la solicitud sin pedirte más datos.
    </p>

    <h2 id="requisitos">3. Requisitos del aviso</h2>
    <p>Para que una notificación sea válida y podamos tramitarla, debe contener:</p>
    <ol>
      <li>
        Identificación de la obra o prestación protegida y, cuando sea posible, los datos de
        registro o la dirección donde puede verificarse la titularidad.
      </li>
      <li>
        La URL exacta de DonDownload o el enlace concreto que, según tu reclamación, infringe
        derechos. Una descripción general no nos permite localizarlo.
      </li>
      <li>
        Tu nombre, dirección, teléfono y correo electrónico, para poder contactarte.
      </li>
      <li>
        Una declaración de buena fe en la que manifiestes que el uso denunciado no está autorizado
        por el titular, su agente o la ley.
      </li>
      <li>
        Una declaración, bajo tu responsabilidad, de que la información del aviso es exacta y de que
        estás facultado para actuar en nombre del titular.
      </li>
      <li>Tu firma física o electrónica.</li>
    </ol>
    <div class="callout">
      Las notificaciones incompletas o manifiestamente infundadas pueden no tramitarse. Ten en cuenta
      que el envío de avisos falsos puede generar responsabilidad para quien los presenta.
    </div>

    <h2 id="envio">4. Dónde enviarlo</h2>
    <p>
      Correo electrónico: <a :href="`mailto:${site.emails.dmca}`">{{ site.emails.dmca }}</a>.
      Si necesitas una dirección postal para notificaciones formales, solicítala en ese mismo correo
      y te la facilitaremos.
    </p>

    <h2 id="proceso">5. Qué ocurre después</h2>
    <ol>
      <li>Acusamos recibo de la notificación cuando es completa.</li>
      <li>Revisamos la reclamación y comprobamos la información aportada.</li>
      <li>
        Si procede, bloqueamos el procesamiento del enlace en un plazo orientativo de 72 horas
        laborables desde la recepción completa.
      </li>
      <li>Te comunicamos la decisión y, si necesitamos más datos, te los pedimos por correo.</li>
    </ol>
    <p>
      También podemos actuar de oficio y dejar de procesar enlaces cuando detectemos un riesgo claro,
      sin necesidad de una notificación previa.
    </p>

    <h2 id="contra">6. Contra-notificación</h2>
    <p>
      Si consideras que el bloqueo de un enlace ha sido un error, puedes enviarnos una
      contra-notificación a la misma dirección. Debe identificar el enlace bloqueado, explicar los
      motivos por los que consideras que el uso es legítimo, aportar la documentación que lo acredite
      y facilitar tus datos de contacto y tu firma.
    </p>
    <p>
      Tras valorarla, podemos restablecer el procesamiento del enlace si la reclamación inicial no se
      sostiene o si la contra-notificación acredita suficientemente la autorización.
    </p>

    <h2 id="reincidencia">7. Política de reincidencia</h2>
    <p>
      Aplicamos una política de tolerancia cero frente a infracciones reiteradas. Cuando detectamos un
      patrón de enlaces que vulneran derechos, podemos limitar o cancelar el acceso al servicio para
      el usuario o la fuente implicados, además de bloquear los enlaces concretos.
    </p>
    <p>
      Si eres titular y detectas varias infracciones, puedes agruparlas en una única notificación
      siempre que identifiques cada URL de forma individual.
    </p>

    <h2 id="marcas">8. Marcas, derechos de imagen y otros derechos</h2>
    <p>
      Este procedimiento también sirve para reclamaciones relacionadas con marcas, derechos de imagen,
      nombres comerciales o competencia desleal. Indica en el asunto el tipo de derecho afectado y
      aporta la documentación que acredite tu legitimación.
    </p>
    <p>
      Para consultas generales sobre propiedad intelectual, escribe a
      <a :href="`mailto:${site.emails.legal}`">{{ site.emails.legal }}</a>.
    </p>
  </LegalLayout>
</template>
