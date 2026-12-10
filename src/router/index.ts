import { createRouter, createWebHistory } from 'vue-router'

import { initializeUserSession, useUser } from '../composables/useUser'
import { sessionRedirect } from './sessionRedirect'

const routes = [
  // Rutas públicas SIN layout (login, guest-login, auth-callback)
  {
    path: '/login',
    component: () => import('../pages/LoginPage.vue'),
    name: 'login'
  },
  {
    path: '/guest-login',
    component: () => import('../pages/GuestLoginPage.vue'),
    name: 'guest-login'
  },
  {
    path: '/auth/callback',
    component: () => import('../pages/AuthCallbackPage.vue'),
    name: 'auth-callback'
  },
  // Rutas principales CON layout (sidebar, header, footer)
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('../pages/IndexPage.vue'), name: 'home' },
      { path: '/anotarse', component: () => import('../pages/AnotarsePage.vue'), name: 'anotarse' },
      { path: '/reacciones', component: () => import('../pages/ReaccionesPage.vue'), name: 'reacciones' },
      { path: '/favoritos', component: () => import('../pages/FavoritesPage.vue'), name: 'favoritos' },
      { path: '/cupones', component: () => import('../pages/CouponsPage.vue'), name: 'cupones' },
      { path: '/settings', component: () => import('../pages/SettingsPage.vue'), name: 'settings' },
      // Mantener rutas anteriores por compatibilidad
      { path: '/queue', redirect: '/anotarse' },
      // /profile fue removida (página obsoleta)
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard para verificar autenticación
router.beforeEach(async to => {
  await initializeUserSession()
  const { isAuthenticated } = useUser()
  return sessionRedirect(to.name, to.query, isAuthenticated.value)
})

export default router
