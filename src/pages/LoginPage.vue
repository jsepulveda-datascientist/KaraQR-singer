<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page>
        <main class="singer-page singer-page--compact">
          <NoTenantPrompt v-if="!isValidTenant" />
          <template v-else>
            <PageHeading
              title="KaraQR Singer"
              description="Inicia sesión para pedir canciones y participar en el karaoke."
            />

            <section class="singer-surface singer-auth-card singer-stack q-pa-lg">
              <q-btn
                color="primary"
                label="Iniciar sesión con Google"
                class="singer-btn full-width"
                unelevated
                :loading="googleLoading"
                :disable="guestLoading"
                @click="handleGoogleLogin"
              />
              <q-btn
                color="primary"
                label="Continuar como invitado"
                class="singer-btn full-width"
                outline
                :loading="guestLoading"
                :disable="googleLoading"
                @click="handleGuestLogin"
              />
            </section>
          </template>
        </main>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTenant } from '../composables/useTenant'
import { authService } from '../services/authService'
import NoTenantPrompt from '../components/NoTenantPrompt.vue'

const router = useRouter()
const { tenantId, extractTenantFromRoute, navigateWithTenant, isValidTenant } = useTenant()

const googleLoading = ref(false)
const guestLoading = ref(false)

async function handleGoogleLogin() {
  googleLoading.value = true
  
  try {
    console.log('🔐 Iniciando login con Google...')
    
    const result = await authService.loginWithGoogle()
    
    if (!result.success) {
      console.error('❌ Error en login con Google:', result.error)
      // TODO: Mostrar mensaje de error al usuario con Quasar Notify
      alert('Error al iniciar sesión con Google. Por favor, intenta nuevamente.')
    }
    
    // Si es exitoso, Google redirigirá automáticamente
    // No necesitamos hacer nada más aquí
    
  } catch (error) {
    console.error('❌ Excepción en Google login:', error)
    alert('Error inesperado. Por favor, intenta nuevamente.')
  } finally {
    // Solo resetear loading si no hubo redirección
    setTimeout(() => {
      googleLoading.value = false
    }, 1000)
  }
}

function handleGuestLogin() {
  guestLoading.value = true
  
  try {
    // Navegar a la página de guest login
    navigateWithTenant('/guest-login')
  } catch (error) {
    console.error('Error navegando a guest login:', error)
  } finally {
    guestLoading.value = false
  }
}

// Verificar tenant al montar el componente
onMounted(() => {
  extractTenantFromRoute()
  console.log('🔐 Login page - Tenant:', tenantId.value)
})
</script>
