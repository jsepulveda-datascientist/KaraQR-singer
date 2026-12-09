<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
  <q-page class="flex flex-center karaqr-page-bg">
    <div class="text-center">
      <q-spinner-ios 
        color="primary" 
        size="80px"
        class="q-mb-xl"
      />
      <div class="text-h5 text-primary q-mb-md">
        {{ statusMessage }}
      </div>
      <div class="text-body1 text-grey-7">
        {{ subMessage }}
      </div>
    </div>
  </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { initializeUserSession, useUser } from '../composables/useUser'
import { useTenant } from '../composables/useTenant'

const { user } = useUser()
const { navigateWithTenant } = useTenant()

const statusMessage = ref('Procesando autenticación con Google...')
const subMessage = ref('Esto puede tomar unos segundos')

onMounted(async () => {
  await initializeUserSession()
  if (user.value.provider === 'google') {
    navigateWithTenant('/')
    return
  }

  statusMessage.value = 'Error en autenticación'
  subMessage.value = 'No se pudo completar el inicio de sesión. Redirigiendo...'
  await new Promise(resolve => setTimeout(resolve, 2000))
  navigateWithTenant('/login')
})
</script>

<style scoped>
/* Estilos heredados del sistema karaqr-page-bg */
</style>
