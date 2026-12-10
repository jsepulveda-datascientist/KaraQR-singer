<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="singer-page singer-page--compact">
    <NoTenantPrompt v-if="!isValidTenant" />
    
    <!-- Formulario de login cuando hay tenant válido -->
    <div v-else class="text-center full-width">
      <PageHeading
        title="Perfil de cantante"
        description="Elige el nombre con el que te llamarán en la pantalla del local."
      />
      
      <q-card class="singer-surface singer-auth-card" flat>
        <q-card-section>
          <!-- Botón volver -->
          <q-btn
            flat
            dense
            round
            icon="arrow_back"
            color="grey-7"
            class="singer-icon-btn q-mb-sm"
            aria-label="Volver al inicio de sesión"
            @click="goBackToLogin"
          >
            <q-tooltip>Volver a opciones de login</q-tooltip>
          </q-btn>
          
          <q-form @submit="handleLogin" class="q-gutter-lg">
            <!-- Nombre artístico -->
            <q-input
              v-model="loginForm.name"
              filled
              label="Tu nombre artístico"
              hint="¿Cómo quieres que te conozcan?"
              autofocus
              :rules="nameRules"
              counter
              maxlength="30"
            >
              <template v-slot:prepend>
                <q-icon name="mic" color="primary" />
              </template>
            </q-input>
            
            <!-- Selección de avatar -->
            <div class="avatar-selection">
              <div class="text-subtitle1 q-mb-md text-center text-grey-8">
                <q-icon name="face" class="q-mr-sm" />
                Elige tu avatar
                <span class="text-grey-5">(opcional)</span>
              </div>
              
              <div class="row justify-center q-gutter-sm">
                <q-btn
                  v-for="(avatar, index) in avatarOptions"
                  :key="avatar"
                  round
                  size="xl"
                  :color="loginForm.avatar === avatar ? 'primary' : 'grey-3'"
                  :outline="loginForm.avatar !== avatar"
                  @click="selectAvatar(avatar)"
                  :aria-label="`Seleccionar avatar ${index + 1}`"
                  :aria-pressed="loginForm.avatar === avatar"
                  class="singer-avatar-option"
                  :class="{ 'selected': loginForm.avatar === avatar }"
                >
                  <q-avatar size="40px">
                    <img :src="avatar" alt="" />
                  </q-avatar>
                  <q-tooltip v-if="loginForm.avatar !== avatar">
                    Seleccionar avatar
                  </q-tooltip>
                </q-btn>
              </div>
              
            </div>
            
            <!-- Botón de login -->
            <q-btn
              type="submit"
              color="primary"
              size="lg"
              label="Conectarse al Karaoke"
              class="full-width singer-btn"
              :loading="loginLoading"
              :disable="!canSubmit"
              unelevated
            >
              <template v-slot:loading>
                <q-spinner-ios color="white" size="24px" />
              </template>
            </q-btn>
            
            <!-- Información de privacidad -->
            <div class="text-center q-mt-lg">
              <q-chip 
                color="grey-2" 
                text-color="grey-7" 
                icon="shield"
                dense
              >
                Tu información se mantiene local y privada
              </q-chip>
            </div>
          </q-form>
        </q-card-section>
      </q-card>
      
    </div>
  </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTenant } from '../composables/useTenant'
import { useUser } from '../composables/useUser'
import { authService } from '../services/authService'
import NoTenantPrompt from '../components/NoTenantPrompt.vue'

const router = useRouter()
const { tenantId, extractTenantFromRoute, navigateWithTenant, isValidTenant } = useTenant()
const { authenticate } = useUser()

// Función para volver a la pantalla de login
function goBackToLogin() {
  navigateWithTenant('/login')
}

// Estado del formulario
const loginForm = reactive({
  name: '',
  avatar: ''
})

const loginLoading = ref(false)

// Opciones de avatar
const avatarOptions = [
  'https://cdn.quasar.dev/img/avatar2.jpg',
  'https://cdn.quasar.dev/img/avatar3.jpg',
  'https://cdn.quasar.dev/img/avatar4.jpg',
  'https://cdn.quasar.dev/img/avatar5.jpg',
  'https://cdn.quasar.dev/img/avatar6.jpg',
  'https://cdn.quasar.dev/img/boy-avatar.png',
  'https://cdn.quasar.dev/img/avatar.png'
]

// Avatar por defecto si no se selecciona ninguno
const defaultAvatar = 'https://cdn.quasar.dev/img/avatar.png'

// Validaciones
const nameRules = [
  (val: string) => !!val || 'El nombre artístico es requerido',
  (val: string) => val.length >= 2 || 'Debe tener al menos 2 caracteres',
  (val: string) => val.length <= 30 || 'Máximo 30 caracteres'
]

const canSubmit = computed(() => {
  return loginForm.name.trim().length >= 2 && 
         loginForm.name.length <= 30
  // Ya no se requiere avatar
})

function selectAvatar(avatar: string) {
  loginForm.avatar = avatar
}

async function handleLogin() {
  // Validar nombre
  const nameValidation = nameRules.every(rule => rule(loginForm.name) === true)
  if (!nameValidation) return
  
  loginLoading.value = true
  
  try {
    // Simular proceso de login
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Usar avatar seleccionado o el por defecto si no hay selección
    const avatarToUse = loginForm.avatar || defaultAvatar
    
    // Autenticar usuario (ahora incluye conexión automática a reacciones)
    authenticate(loginForm.name.trim(), avatarToUse)
    
    // Redirigir al home después del login exitoso
    navigateWithTenant('/')
    
  } catch (error) {
    console.error('Error en el login:', error)
    // Aquí podrías mostrar un mensaje de error al usuario
  } finally {
    loginLoading.value = false
  }
}

// Verificar tenant al montar el componente
onMounted(() => {
  extractTenantFromRoute()
  console.log('🔐 Login page - Tenant:', tenantId.value)
})
</script>
