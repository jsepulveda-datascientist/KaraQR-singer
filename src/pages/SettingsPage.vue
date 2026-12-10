<template>
  <q-page>
    <div class="singer-page singer-page--compact">
      <PageHeading title="Configuración" />

        <!-- Información del perfil -->
        <q-card class="q-mb-md singer-surface" flat>
          <q-card-section>
            <div class="row items-center justify-between q-mb-md">
              <div class="text-h6">
                <q-icon name="person" class="q-mr-sm" color="primary" />
                Perfil de Cantante
              </div>
            </div>
            
            <div class="row items-center justify-between q-mb-md">
              <div class="row items-center">
                <q-avatar size="64px" class="q-mr-md">
                  <img v-if="user.avatar" :src="user.avatar" alt="Avatar">
                  <q-icon v-else name="person" size="32px" color="white" />
                </q-avatar>
                <div>
                  <div class="text-subtitle1 text-weight-medium">{{ user.name }}</div>
                  <div class="text-caption text-grey-7">Cantante</div>
                </div>
              </div>

              <q-btn
                outline
                color="primary"
                icon="edit"
                label="Editar"
                @click="openEditDialog"
              />
            </div>

            <div class="text-caption text-grey-7 q-mb-md">
              Puedes personalizar tu nombre artístico y avatar para el karaoke. Si iniciaste con Google, estos cambios no modifican tu nombre, avatar ni correo de tu cuenta.
            </div>

            <q-separator class="q-my-md" />

            <!-- Sesión de Google (solo lectura; NO mostrar para invitado) -->
            <div v-if="user.provider === 'google'">
              <div class="text-subtitle2 q-mb-md">
                <q-icon name="shield" class="q-mr-sm" />
                Autenticación Google
              </div>

              <div class="row items-center q-mb-md">
                <q-avatar size="56px" class="q-mr-md">
                  <img v-if="user.authAvatar" :src="user.authAvatar" alt="Google Avatar">
                  <q-icon v-else name="person" size="28px" />
                </q-avatar>
                <div>
                  <div class="text-subtitle1 text-weight-medium">{{ user.authName }}</div>
                  <div class="text-caption text-grey-7" v-if="user.email">{{ user.email }}</div>
                </div>
              </div>

              <q-separator class="q-my-md" />
            </div>


          </q-card-section>
        </q-card>

        <q-btn
          color="secondary"
          size="lg"
          label="Volver"
          icon="arrow_back"
          class="singer-btn full-width" outline
          @click="goToHome"
        />

        <!-- Modal: Editar perfil de cantante -->
        <q-dialog v-model="showEditDialog" persistent>
          <q-card class="singer-dialog">
            <q-card-section class="row items-center justify-between">
              <div class="text-h6">Editar perfil</div>
              <q-btn flat round icon="close" @click="closeEditDialog" />
            </q-card-section>

            <q-separator />

            <q-card-section>
              <q-form @submit.prevent="saveProfile" class="q-gutter-md">
                <q-input
                  v-model="editForm.name"
                  filled
                  label="Nombre artístico"
                  hint="Tu nombre para el karaoke"
                  :rules="[val => !!val || 'El nombre es requerido']"
                  counter
                  maxlength="30"
                >
                  <template v-slot:prepend>
                    <q-icon name="edit" />
                  </template>
                </q-input>

                <div>
                  <div class="text-subtitle2 q-mb-md">
                    <q-icon name="face" class="q-mr-sm" />
                    Seleccionar avatar
                  </div>
                  <div class="row q-gutter-sm">
                    <q-avatar
                      v-for="(avatar, index) in avatarOptions"
                      :key="index"
                      size="50px"
                      class="cursor-pointer singer-avatar-option"
                      :class="{ 'selected': editForm.avatar === avatar }"
                      @click="editForm.avatar = avatar"
                    >
                      <img :src="avatar" alt="Avatar option">
                    </q-avatar>
                  </div>
                </div>

                <div class="row q-col-gutter-sm">
                  <div class="col-6">
                    <q-btn
                      flat
                      color="grey-7"
                      label="Cancelar"
                      class="full-width"
                      @click="closeEditDialog"
                    />
                  </div>
                  <div class="col-6">
                    <q-btn
                      color="primary"
                      label="Guardar"
                      icon="save"
                      class="full-width"
                      :loading="saving"
                      type="submit"
                    />
                  </div>
                </div>
              </q-form>
            </q-card-section>
          </q-card>
        </q-dialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { ref, reactive, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useUser } from '../composables/useUser'
import { useTenant } from '../composables/useTenant'

const $q = useQuasar()
const { user, updateUserProfile } = useUser()
const { navigateWithTenant } = useTenant()

const saving = ref(false)
const showEditDialog = ref(false)

// Formulario de edición
const editForm = reactive({
  name: '',
  avatar: ''
})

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

// Cargar datos del usuario
function loadUserData() {
  editForm.name = user.value.name
  editForm.avatar = user.value.avatar || ''
}

function openEditDialog() {
  loadUserData()
  showEditDialog.value = true
}

function closeEditDialog() {
  showEditDialog.value = false
}

// Guardar perfil
async function saveProfile() {
  if (!editForm.name.trim()) {
    return
  }

  saving.value = true
  try {
    // Actualizar perfil de usuario
    await updateUserProfile({
      name: editForm.name.trim(),
      avatar: editForm.avatar
    })

    // Mostrar mensaje de éxito
    $q.notify({
      type: 'positive',
      message: '✅ Perfil actualizado correctamente',
      position: 'top',
      timeout: 2000,
      icon: 'check_circle'
    })
    
    console.log('✅ Perfil actualizado correctamente')

    // Cerrar modal después de guardar
    showEditDialog.value = false
  } catch (error) {
    console.error('❌ Error al guardar perfil:', error)
    
    $q.notify({
      type: 'negative',
      message: '❌ Error al guardar el perfil',
      position: 'top',
      timeout: 2000,
      icon: 'error'
    })
  } finally {
    saving.value = false
  }
}

// Navegar al home
function goToHome() {
  navigateWithTenant('/')
}

onMounted(() => {
  loadUserData()
})
</script>
