<script setup>
import FaqItem from '@/components/FaqItem.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useSeo } from '@/composables/useSeo'
import { site } from '@/config/site'

const groups = [
  {
    title: 'General',
    items: [
      {
        q: '¿DonDownload es gratis?',
        a: 'Sí. Analizar enlaces y consultar las calidades no tiene coste. No hay suscripciones ni cuentas de pago, y no pedimos datos de tarjeta.',
      },
      {
        q: '¿Necesito registrarme o instalar algo?',
        a: 'No. Funciona directamente en el navegador, en escritorio y en móvil. Si quieres, puedes añadir la web a tu pantalla de inicio como acceso rápido.',
      },
      {
        q: '¿Qué enlaces puedo analizar?',
        a: 'Enlaces públicos de las fuentes compatibles sobre contenido propio, con licencia abierta, de dominio público o para el que tengas autorización. Si el contenido es privado, de pago o está protegido, el análisis fallará a propósito.',
      },
      {
        q: '¿Por qué a veces no aparece ninguna calidad?',
        a: 'Puede ocurrir por varias razones: el contenido está protegido con DRM, es privado o requiere suscripción, la fuente no permite el acceso, hay una restricción geográfica o el enlace ha caducado. En esos casos no hacemos ninguna excepción.',
      },
      {
        q: '¿Puedo usar la web en el móvil?',
        a: 'Sí. La interfaz está pensada primero para pantallas pequeñas: selector de calidades táctil, objetivos grandes y diseño adaptable. También funciona sin conexión una vez cargada la aplicación.',
      },
    ],
  },
  {
    title: 'Calidades y archivos',
    items: [
      {
        q: '¿Puedo descargar solo el audio?',
        a: 'Sí, cuando la fuente lo permite. Cambia al selector «Audio» y elige entre las pistas disponibles, normalmente MP3 o M4A de 128 a 320 kbps.',
      },
      {
        q: '¿Qué significa la etiqueta «Recomendado»?',
        a: 'Es la calidad con mejor relación entre resolución y tamaño para la mayoría de usos. Puedes elegir cualquier otra sin problema.',
      },
      {
        q: '¿El tamaño estimado es exacto?',
        a: 'Es una aproximación calculada a partir de la duración y el bitrate. El archivo final puede variar ligeramente según el códec y el contenedor.',
      },
      {
        q: '¿Se puede descargar en 4K?',
        a: 'Solo si el archivo original ofrece esa resolución y la fuente permite el acceso. No reescalamos ni inventamos calidades que no existan.',
      },
    ],
  },
  {
    title: 'Privacidad y legal',
    items: [
      {
        q: '¿Guardáis los enlaces que pego?',
        a: 'No. El análisis es efímero y no asociamos enlaces a tu identidad. El historial de «Recientes» se guarda únicamente en el almacenamiento local de tu navegador y puedes borrarlo cuando quieras.',
      },
      {
        q: '¿Puedo descargar cualquier video de internet?',
        a: 'No. Solo contenido propio, autorizado o de dominio público. No procesamos material protegido con medidas tecnológicas de protección, contenido privado ni contenido de pago.',
      },
      {
        q: '¿Qué pasa si un titular reclama derechos?',
        a: 'Atendemos las notificaciones de retirada a través de nuestro canal de copyright. Si el contenido infringe derechos, dejamos de procesarlo y respondemos al titular en los plazos indicados.',
      },
      {
        q: '¿Cómo reporto un error o un enlace que no funciona?',
        a: 'Escríbenos desde la página de contacto con la URL y una descripción del problema. Los fallos de fuentes concretas nos ayudan a mantener la lista de compatibilidad.',
      },
    ],
  },
]

const allQuestions = groups.flatMap((group) => group.items)

useSeo({
  title: 'Preguntas frecuentes',
  description:
    'Resolvemos las dudas más habituales sobre DonDownload: calidades, formatos, privacidad, contenido permitido y retirada de enlaces.',
  path: '/faq',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allQuestions.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
    isPartOf: { '@type': 'WebSite', name: site.name, url: site.url },
  },
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Ayuda"
      title="Preguntas frecuentes"
      lede="Todo lo que conviene saber antes de pegar un enlace: qué descargamos, qué no, cómo tratamos tus datos y qué hacer si algo falla."
    >
      <div class="faq-links">
        <RouterLink to="/como-funciona" class="btn btn--surface btn--sm">Cómo funciona</RouterLink>
        <RouterLink to="/legal/terminos" class="btn btn--surface btn--sm">Términos de uso</RouterLink>
        <RouterLink to="/legal/dmca" class="btn btn--surface btn--sm">Copyright</RouterLink>
      </div>
    </PageHeader>

    <section class="container section--tight">
      <div class="faq-layout">
        <nav class="faq-nav" aria-label="Categorías de preguntas">
          <a v-for="group in groups" :key="group.title" :href="`#${group.title.toLowerCase().replaceAll(' ', '-')}`">
            {{ group.title }}
          </a>
        </nav>

        <div class="faq-groups">
          <section
            v-for="group in groups"
            :id="group.title.toLowerCase().replaceAll(' ', '-')"
            :key="group.title"
            class="faq-group"
          >
            <h2 class="faq-group__title">{{ group.title }}</h2>
            <div class="faq-group__box card card--pad">
              <FaqItem v-for="item in group.items" :key="item.q" :question="item.q">
                <p>{{ item.a }}</p>
              </FaqItem>
            </div>
          </section>
        </div>
      </div>
    </section>

    <section class="container section--tight">
      <div class="help-band card card--pad">
        <div>
          <h2 class="help-band__title">¿No encuentras tu respuesta?</h2>
          <p>Cuéntanos qué necesitas y te respondemos por correo.</p>
        </div>
        <RouterLink to="/contacto" class="btn btn--primary">Escribirnos</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.faq-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 22px;
}

.faq-layout {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: clamp(24px, 4vw, 48px);
  align-items: start;
}

.faq-nav {
  position: sticky;
  top: calc(var(--header-h) + 24px);
  display: grid;
  gap: 3px;
}

.faq-nav a {
  padding: 6px 10px;
  border-radius: var(--radius-xs);
  color: var(--text-2);
  font-size: 0.85rem;
  text-decoration: none;
}

.faq-nav a:hover {
  background: var(--fill);
  color: var(--text);
  text-decoration: none;
}

.faq-groups {
  display: grid;
  gap: 34px;
}

.faq-group__title {
  margin-bottom: 10px;
  color: var(--text-3);
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 650;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.faq-group__box {
  padding-block: 4px;
}

.help-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.help-band__title {
  font-size: 1.12rem;
}

.help-band p {
  margin-top: 4px;
  color: var(--text-2);
  font-size: 0.9rem;
}

@media (max-width: 820px) {
  .faq-layout {
    grid-template-columns: 1fr;
  }

  .faq-nav {
    position: static;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;
  }

  .faq-nav::-webkit-scrollbar {
    display: none;
  }

  .faq-nav a {
    flex: none;
    border: 1px solid var(--separator);
    border-radius: var(--radius-pill);
    background: var(--surface);
    font-size: 0.8rem;
    padding: 5px 12px;
  }

  .help-band .btn {
    width: 100%;
  }
}
</style>
