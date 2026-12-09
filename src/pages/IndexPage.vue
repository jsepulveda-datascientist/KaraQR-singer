<template>
  <q-page class="karaqr-page-bg">
    <!-- Contenido principal -->
    
    <!-- Mostrar prompt cuando no hay tenant configurado -->
    <NoTenantPrompt v-if="!isValidTenant" />
    
    <!-- Contenido principal cuando está autenticado Y hay tenant -->
    <main v-else class="singer-page singer-page--compact">
      <PageHeading
        :title="`¡Bienvenido, ${user.name}!`"
        description="Elige tu próxima canción o reacciona a quien está cantando."
      />

      <div class="singer-surface singer-stack q-pa-lg">
        <q-btn
          color="primary"
          label="Anotarse"
          icon="mic"
          class="singer-btn full-width"
          unelevated
          @click="navigateWithTenant('/anotarse')"
        />
        <q-btn
          color="primary"
          label="Reaccionar"
          icon="favorite_border"
          class="singer-btn full-width"
          outline
          @click="navigateWithTenant('/reacciones')"
        />
      </div>
    </main>
  </q-page>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { onMounted } from 'vue'
import { useTenant } from '../composables/useTenant'
import { useUser } from '../composables/useUser'
import NoTenantPrompt from '../components/NoTenantPrompt.vue'

const { extractTenantFromRoute, navigateWithTenant, isValidTenant } = useTenant()
const { user } = useUser()

onMounted(() => {
  extractTenantFromRoute()
})
</script>
