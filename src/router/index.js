import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/como-funciona',
      name: 'how',
      component: () => import('@/views/HowItWorksView.vue'),
    },
    { path: '/faq', name: 'faq', component: () => import('@/views/FaqView.vue') },
    { path: '/contacto', name: 'contact', component: () => import('@/views/ContactView.vue') },
    { path: '/legal/terminos', name: 'terms', component: () => import('@/views/TermsView.vue') },
    {
      path: '/legal/privacidad',
      name: 'privacy',
      component: () => import('@/views/PrivacyView.vue'),
    },
    { path: '/legal/cookies', name: 'cookies', component: () => import('@/views/CookiesView.vue') },
    { path: '/legal/dmca', name: 'dmca', component: () => import('@/views/DmcaView.vue') },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition

    if (to.hash) {
      return new Promise((resolve) => {
        window.setTimeout(() => {
          resolve({ el: to.hash, top: 84, behavior: 'smooth' })
        }, 140)
      })
    }

    return { top: 0 }
  },
})

router.afterEach((to) => {
  window.requestAnimationFrame(() => {
    const main = document.getElementById('main')
    if (main) main.focus({ preventScroll: true })
  })
})

export default router
