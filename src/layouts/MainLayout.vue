<template src="../templates/layouts/MainLayout.html"></template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute } from 'vue-router'
import { useTenant } from '../composables/useTenant'
import { refreshGuestSession, USER_STORAGE_KEY, useUser } from '../composables/useUser'
import { reactionsService } from '../services/reactionsService'
import EssentialLink from '../components/EssentialLink.vue'
import type { EssentialLinkProps } from '../types/components'

const route = useRoute()
const $q = useQuasar()
const { tenantId, navigateWithTenant } = useTenant()
const { user, logout: userLogout, isAuthenticated } = useUser()

// Detectar si estamos en la página de login
const isLoginPage = computed(() => route.name === 'login')

// Estado de conexión a reacciones
const isConnected = ref(false)

// Función para verificar estado de conexión periódicamente
const checkConnectionStatus = () => {
  isConnected.value = reactionsService.isChannelConnected()
}

let connectionCheckInterval: ReturnType<typeof setInterval> | undefined

const essentialLinks: EssentialLinkProps[] = [
  {
    title: 'Inicio',
    caption: 'Página principal',
    icon: 'home',
    link: '/'
  },
  {
    title: 'Anotarse para cantar',
    caption: 'Únete a la cola de canciones',
    icon: 'mic',
    link: '/anotarse'
  },
  {
    title: 'Reacciones',
    caption: 'Reacciona a las presentaciones',
    icon: 'favorite',
    link: '/reacciones'
  },
  {
    title: 'Mis Favoritos',
    caption: 'Gestiona tus temas favoritos',
    icon: 'star',
    link: '/favoritos'
  },
  {
    title: 'Cupones y Descuentos',
    caption: 'Ofertas exclusivas',
    icon: 'local_offer',
    link: '/cupones'
  }
]

const leftDrawerOpen = ref(false)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

async function logout() {
  try {
    await userLogout()
  } catch {
    $q.notify({ type: 'negative', message: 'No se pudo cerrar sesión. Inténtalo de nuevo.' })
  }
}

function redirectToHome() {
  navigateWithTenant('/')
}

function handleStorage(event: StorageEvent) {
  if (event.storageArea === localStorage && (event.key === USER_STORAGE_KEY || event.key === null)) {
    refreshGuestSession()
  }
}

watch(isAuthenticated, authenticated => {
  if (!authenticated) navigateWithTenant('/login')
})

watch([tenantId, isAuthenticated], ([tenant, authenticated]) => {
  if (tenant && authenticated) {
    void reactionsService.connect(tenant).catch(() => {
      isConnected.value = false
    })
  }
}, { immediate: true })

onMounted(() => {
  window.addEventListener('storage', handleStorage)
  checkConnectionStatus()
  connectionCheckInterval = setInterval(checkConnectionStatus, 2000)
})

onUnmounted(() => {
  window.removeEventListener('storage', handleStorage)
  clearInterval(connectionCheckInterval)
})
</script>

<style src="../styles/layouts/MainLayout.scss" scoped></style>
