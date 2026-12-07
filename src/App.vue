<script setup>
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import ToastHost from '@/components/ToastHost.vue'
import CookieConsent from '@/components/CookieConsent.vue'
</script>

<template>
  <a class="skip-link" href="#main">Saltar al contenido</a>
  <AppHeader />
  <main id="main" class="app-main" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
  <CookieConsent />
  <ToastHost />
</template>
