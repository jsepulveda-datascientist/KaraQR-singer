<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="singer-page singer-page--compact">
        <div class="singer-surface q-pa-lg" role="status">
          <PageHeading :title="statusMessage" :description="subMessage" />
          <q-spinner-ios color="primary" size="36px" aria-hidden="true" />
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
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
