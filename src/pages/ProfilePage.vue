<template>
  <q-page class="q-pa-md karaqr-page-bg">
    <q-card>
      <q-card-section class="text-center q-py-xl">
        <q-icon name="info" size="xl" color="primary" />
        <div class="text-h6 q-mt-md">Página movida</div>
        <div class="text-subtitle2 text-grey q-mt-sm">
          El perfil ahora se gestiona desde Configuración.
        </div>
        <q-btn
          color="primary"
          label="Ir a Configuración"
          class="q-mt-md"
          @click="goToSettings"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useTenant } from '../composables/useTenant'

const { navigateWithTenant } = useTenant()

function goToSettings() {
  navigateWithTenant('/settings')
}

onMounted(() => {
  // Redirección automática silenciosa
  navigateWithTenant('/settings')
})
</script>