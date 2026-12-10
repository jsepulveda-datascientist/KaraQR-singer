<template>
  <q-page class="karaqr-page-bg">
    <!-- Contenido principal -->
    
    <!-- Mostrar prompt cuando no hay tenant configurado -->
    <NoTenantPrompt v-if="!isValidTenant" />
    
    <!-- Contenido normal cuando hay tenant válido -->
    <div v-else class="singer-page singer-page--compact">
    <!-- Pantalla de confirmación -->
    <div v-if="showConfirmation" class="text-center confirmation-screen">
      <PageHeading
        class="singer-status singer-status--success"
        icon="check_circle"
        title="Solicitud enviada"
        description="Te llamaremos en la pantalla del local cuando sea tu turno."
      />

      <q-card class="singer-surface" flat>
        <q-card-section class="card-header">
          <div class="text-h6 text-center q-mb-md">Tu selección musical</div>
        </q-card-section>
        
        <q-card-section class="song-details">
          <q-list class="selection-list">
            <q-item class="selection-item">
              <q-item-section avatar>
                <div class="singer-item-icon">
                  <q-icon name="person" color="primary" size="md" />
                </div>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">Cantante</q-item-label>
                <q-item-label caption class="text-subtitle2">{{ submittedSong?.name }}</q-item-label>
              </q-item-section>
            </q-item>
            
            <q-item class="selection-item">
              <q-item-section avatar>
                <div class="singer-item-icon">
                  <q-icon name="music_note" color="primary" size="md" />
                </div>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">Canción</q-item-label>
                <q-item-label caption class="text-subtitle2">{{ submittedSong?.title }}</q-item-label>
              </q-item-section>
            </q-item>
            
            <q-item class="selection-item">
              <q-item-section avatar>
                <div class="singer-item-icon">
                  <q-icon name="album" color="primary" size="md" />
                </div>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">Artista</q-item-label>
                <q-item-label caption class="text-subtitle2">{{ submittedSong?.artist }}</q-item-label>
              </q-item-section>
            </q-item>
            
            <q-item v-if="submittedSong?.youtubeLink" class="selection-item">
              <q-item-section avatar>
                <div class="singer-item-icon">
                  <q-icon name="smart_display" color="primary" size="md" />
                </div>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">Video de YouTube</q-item-label>
                <q-item-label caption class="text-blue">
                  <a :href="submittedSong?.youtubeLink" target="_blank" class="youtube-link">
                    {{ submittedSong?.youtubeLink }}
                  </a>
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
          
          <div class="action-buttons q-mt-xl">
            <q-btn
              color="primary"
              size="lg"
              icon="mic"
              label="Anotar otra canción"
              class="singer-btn full-width q-mb-sm"
              unelevated
              @click="resetForm"
            />
            <q-btn
              color="primary"
              outline
              size="md"
              label="Volver al inicio"
              class="singer-btn full-width"
              @click="navigateWithTenant('/')"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
    
    <!-- Formulario original -->
    <div v-else class="form-container">
      <PageHeading
        title="Anotarse para cantar"
        description="Elige la canción y agrega un enlace de YouTube si tienes uno."
      />

      <q-card class="singer-surface" flat>
        <q-card-section class="form-section">
          <q-form @submit.prevent="addSong" class="song-form">
            <div class="form-field">
              <q-input
                v-model="newSong.singer"
                filled
                label="Tu nombre artístico"
                hint="Tu nombre registrado en el sistema"
                :rules="[val => !!val || 'El nombre es requerido']"
                readonly
                :disable="true"
              >
                <template v-slot:prepend>
                  <q-icon name="person" class="field-icon" />
                </template>
              </q-input>
            </div>
            
            <div class="form-field">
              <q-input
                v-model="newSong.title"
                filled
                label="Título de la canción"
                hint="El nombre de la canción que quieres interpretar"
                :rules="[val => !!val || 'El título es requerido']"
              >
                <template v-slot:prepend>
                  <q-icon name="music_note" class="field-icon" />
                </template>
              </q-input>
            </div>
            
            <div class="form-field">
              <q-input
                v-model="newSong.artist"
                filled
                label="Artista original"
                hint="Intérprete original de la canción"
                :rules="[val => !!val || 'El artista es requerido']"
              >
                <template v-slot:prepend>
                  <q-icon name="album" class="field-icon" />
                </template>
              </q-input>
            </div>
            
            <div class="form-field">
              <q-input
                v-model="newSong.youtubeLink"
                filled
                label="Link de YouTube (opcional)"
                hint="Comparte tu versión karaoke preferida"
                type="url"
              >
                <template v-slot:prepend>
                  <q-icon name="smart_display" class="field-icon" />
                </template>
              </q-input>
            </div>
            
            <div class="submit-section q-mt-xl">
              <q-btn
                type="submit"
                color="primary"
                size="xl"
                icon="mic"
                label="Anotarme en la cola"
                class="singer-btn full-width"
                unelevated
                :loading="loading"
                :disable="loading"
              >
                <template v-slot:loading>
                  <q-spinner-ios color="white" size="24px" />
                </template>
              </q-btn>
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </div>
    </div> <!-- Cierre del div v-else -->
  </q-page>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { queueService } from '../services/queueService'
import { useTenant } from '../composables/useTenant'
import { useUser } from '../composables/useUser'
import type { SongRequest } from '../types/queue'
import NoTenantPrompt from '../components/NoTenantPrompt.vue'
import config from '../config'

const $q = useQuasar()
const { tenantId, extractTenantFromRoute, navigateWithTenant, isValidTenant, requireTenant } = useTenant()
const { userName, user, isAuthenticated } = useUser()
const loading = ref(false)
const showConfirmation = ref(false)
const submittedSong = ref<SongRequest | null>(null)

const newSong = ref({
  title: '',
  artist: '',
  singer: '',
  youtubeLink: ''
})

// Cargar el nombre del usuario desde el composable
onMounted(() => {
  // Extraer tenant de la URL
  extractTenantFromRoute()
  
  // Usar el nombre del usuario autenticado
  newSong.value.singer = userName.value
})

async function addSong() {
  
  // Validar que existe tenant antes de enviar
  if (!requireTenant()) {
    
    $q.notify({
      type: 'warning',
      message: 'No hay local configurado',
      caption: 'Escanea el QR del establecimiento primero',
      icon: 'qr_code_scanner',
      position: 'top'
    })
    return
  }

  loading.value = true
  
  try {
    
    // Preparar datos de la solicitud
    const songRequest: SongRequest = {
      name: newSong.value.singer,
      title: newSong.value.title,
      artist: newSong.value.artist,
      youtubeLink: newSong.value.youtubeLink || undefined
    }
    
    
    // Enviar a la API real
    await queueService.addSongToQueue(songRequest)
    
    // Guardar para mostrar en confirmación
    submittedSong.value = songRequest
    
    // Mostrar notificación de éxito
    $q.notify({
      type: 'positive',
      message: '¡Canción agregada exitosamente!',
      caption: 'Te llamaremos en la pantalla del local cuando sea tu turno',
      icon: 'mic',
      position: 'top'
    })
    
    // Mostrar pantalla de confirmación
    showConfirmation.value = true
    
  } catch (error: any) {
    console.error('Error al enviar canción')
    
    // Mostrar notificación de error
    $q.notify({
      type: 'negative',
      message: 'Error al enviar canción',
      caption: error.message || 'Inténtalo de nuevo',
      icon: 'error',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

function resetForm() {
  // Limpiar formulario y volver a la pantalla principal
  showConfirmation.value = false
  submittedSong.value = null
  
  // Mantener el nombre del usuario al limpiar el formulario usando el composable
  newSong.value = {
    title: '',
    artist: '',
    singer: userName.value,
    youtubeLink: ''
  }
}

</script>

<style scoped>
.song-form {
  display: grid;
  gap: 1rem;
}

.field-icon {
  color: var(--singer-muted);
}

.youtube-link {
  color: var(--q-primary);
  overflow-wrap: anywhere;
}
</style>
