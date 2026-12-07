<script setup>
import LegalLayout from '@/components/LegalLayout.vue'
import { useSeo } from '@/composables/useSeo'
import { site } from '@/config/site'

const toc = [
  { id: 'responsable', label: 'Responsable' },
  { id: 'datos', label: 'Datos que tratamos' },
  { id: 'finalidades', label: 'Finalidades' },
  { id: 'bases', label: 'Bases jurídicas' },
  { id: 'conservacion', label: 'Conservación' },
  { id: 'destinatarios', label: 'Destinatarios' },
  { id: 'derechos', label: 'Tus derechos' },
  { id: 'seguridad', label: 'Seguridad' },
  { id: 'menores', label: 'Menores' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'cambios', label: 'Cambios' },
]

useSeo({
  title: 'Política de privacidad',
  description:
    'Cómo trata DonDownload los datos personales: qué recogemos, con qué finalidad, cuánto tiempo lo conservamos y cómo ejercer tus derechos.',
  path: '/legal/privacidad',
})
</script>

<template>
  <LegalLayout
    title="Política de privacidad"
    label="Privacidad"
    intro="Explicamos, en lenguaje claro, qué datos personales tratamos cuando usas DonDownload, para qué los usamos y cómo puedes controlarlos."
    :toc="toc"
  >
    <h2 id="responsable">1. Responsable del tratamiento</h2>
    <p>
      El responsable del tratamiento es <strong>{{ site.name }}</strong>, titular de
      {{ site.url }}. Puedes contactar con nosotros en
      <a :href="`mailto:${site.emails.privacy}`">{{ site.emails.privacy }}</a> para cualquier
      cuestión relacionada con privacidad.
    </p>

    <h2 id="datos">2. Datos que tratamos</h2>
    <p>El servicio está diseñado para recoger lo mínimo posible. Tratamos:</p>
    <ul>
      <li>
        <strong>Enlaces que analizas.</strong> La URL se procesa de forma transitoria para devolver
        las calidades disponibles. No la vinculamos a tu identidad ni la usamos para perfilado.
      </li>
      <li>
        <strong>Datos técnicos de conexión.</strong> Dirección IP, fecha y hora, agente de usuario y
        registros de errores, necesarios para prestar el servicio, mantener la seguridad y prevenir
        abusos.
      </li>
      <li>
        <strong>Datos de contacto.</strong> Si nos escribes, tratamos tu nombre, correo y el
        contenido del mensaje para atender tu solicitud.
      </li>
      <li>
        <strong>Preferencias locales.</strong> Tema visual, consentimiento y enlaces recientes se
        guardan en el almacenamiento de tu navegador, no en nuestros servidores.
      </li>
    </ul>
    <p>
      No solicitamos cuenta, no pedimos datos de pago y no vendemos datos personales a terceros.
    </p>

    <h2 id="finalidades">3. Finalidades del tratamiento</h2>
    <ul>
      <li>Prestar el servicio de análisis y descarga que solicitas.</li>
      <li>Mantener la seguridad, detectar abusos y aplicar límites de uso.</li>
      <li>Atender consultas, incidencias y solicitudes de retirada de contenido.</li>
      <li>Cumplir obligaciones legales y responder a requerimientos de autoridades competentes.</li>
      <li>Medir de forma agregada el uso del sitio, solo si has aceptado la analítica.</li>
    </ul>

    <h2 id="bases">4. Bases jurídicas</h2>
    <ul>
      <li>
        <strong>Ejecución del servicio</strong> (art. 6.1.b): tratar el enlace y los datos técnicos
        necesarios para devolverte el resultado.
      </li>
      <li>
        <strong>Interés legítimo</strong> (art. 6.1.f): seguridad, prevención de fraude y abuso, y
        mejora del servicio.
      </li>
      <li>
        <strong>Consentimiento</strong> (art. 6.1.a): analítica opcional y comunicaciones que
        solicites.
      </li>
      <li>
        <strong>Obligación legal</strong> (art. 6.1.c): conservación de información ante
        requerimientos legales.
      </li>
    </ul>

    <h2 id="conservacion">5. Plazos de conservación</h2>
    <p>
      Los registros técnicos se conservan durante un máximo de 30 días, salvo que deban mantenerse
      para investigar un abuso o atender un requerimiento legal. Los mensajes de contacto se
      conservan el tiempo necesario para resolver la solicitud y, después, durante los plazos de
      prescripción aplicables. Las preferencias locales permanecen en tu navegador hasta que las
      borras.
    </p>

    <h2 id="destinatarios">6. Destinatarios y encargados</h2>
    <p>
      Para operar la web utilizamos proveedores de alojamiento, red de distribución y correo
      electrónico que actúan como encargados del tratamiento bajo contrato y con medidas de
      seguridad adecuadas. Solo acceden a los datos necesarios para prestar su servicio.
    </p>
    <p>
      No cedemos datos a terceros con fines publicitarios. Podemos comunicar información cuando lo
      exija una norma o una resolución judicial o administrativa.
    </p>

    <h2 id="transferencias">7. Transferencias internacionales</h2>
    <p>
      Si algún proveedor trata datos fuera del Espacio Económico Europeo, aplicamos garantías
      adecuadas conforme al RGPD, como cláusulas contractuales tipo o decisiones de adecuación de la
      Comisión Europea. Puedes solicitarnos información sobre esas garantías.
    </p>

    <h2 id="derechos">8. Tus derechos</h2>
    <p>
      Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del
      tratamiento y portabilidad escribiendo a
      <a :href="`mailto:${site.emails.privacy}`">{{ site.emails.privacy }}</a>. También puedes
      retirar tu consentimiento en cualquier momento, sin que ello afecte a la licitud del
      tratamiento previo.
    </p>
    <p>
      Responderemos en el plazo máximo de un mes, prorrogable cuando la complejidad lo justifique.
      Si consideras que no hemos atendido correctamente tu solicitud, puedes reclamar ante la
      autoridad de control de protección de datos competente en tu país de residencia.
    </p>

    <h2 id="seguridad">9. Seguridad</h2>
    <p>
      Aplicamos medidas técnicas y organizativas razonables: cifrado en tránsito mediante HTTPS,
      control de accesos, minimización de datos, registro limitado y revisión periódica de
      dependencias. Ningún sistema es completamente infalible, pero trabajamos para reducir el riesgo
      y notificar los incidentes relevantes conforme a la normativa.
    </p>

    <h2 id="menores">10. Menores de edad</h2>
    <p>
      El servicio no está dirigido a menores de 14 años y no recopilamos conscientemente sus datos.
      Si detectamos que hemos recibido información de un menor sin base legal, la eliminaremos lo
      antes posible.
    </p>

    <h2 id="cookies">11. Cookies y almacenamiento local</h2>
    <p>
      Usamos almacenamiento técnico necesario para recordar tu tema, tu decisión sobre cookies y los
      enlaces recientes de tu navegador. La analítica es opcional y solo se activa con tu
      consentimiento. Consulta la <RouterLink to="/legal/cookies">política de cookies</RouterLink>
      para ver el detalle.
    </p>

    <h2 id="cambios">12. Cambios en esta política</h2>
    <p>
      Podemos actualizar esta política para reflejar cambios legales o técnicos. Publicaremos la
      versión vigente con su fecha de actualización. Si el cambio afecta a tratamientos basados en
      consentimiento, te lo pediremos de nuevo cuando corresponda.
    </p>

    <h2 id="contacto">13. Contacto</h2>
    <p>
      Para ejercer tus derechos o resolver cualquier duda:
      <a :href="`mailto:${site.emails.privacy}`">{{ site.emails.privacy }}</a>. Para retiradas de
      contenido, usa el canal de <RouterLink to="/legal/dmca">copyright</RouterLink>.
    </p>
  </LegalLayout>
</template>
