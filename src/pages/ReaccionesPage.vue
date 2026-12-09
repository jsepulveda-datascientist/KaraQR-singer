<template src="../templates/pages/ReaccionesPage.html"></template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useTenant } from '../composables/useTenant'
import { useUser } from '../composables/useUser'
import { reactionsService } from '../services/reactionsService'
import { queueService } from '../services/queueService'
import type { Reaction } from '../services/reactionsService'
import type { QueueEntry } from '../types/queue'
import NoTenantPrompt from '../components/NoTenantPrompt.vue'

interface Performance {
  id?: string | number
  name: string
  title_raw?: string
  youtube_url?: string
  status: string
}

interface ReactionButton {
  emoji: string
  type: Reaction['type']
  color: string
  count: number
}

// Composables y servicios
const $q = useQuasar()
const { tenantId, isValidTenant, requireTenant, navigateWithTenant } = useTenant()
const { userName, user } = useUser()

// Estado reactivo
const isConnected = ref(false)

// Verificación periódica de sesión

const currentPerformance = ref<Performance | null>(null)
const calledPerformance = ref<Performance | null>(null)

const reactions = ref<ReactionButton[]>([
  { emoji: '❤️', type: 'love', color: 'pink-3', count: 0 },
  { emoji: '👏', type: 'clap', color: 'green-3', count: 0 },
  { emoji: '🤘', type: 'rock', color: 'red-3', count: 0 },
  { emoji: '🤩', type: 'mindblown', color: 'deep-purple-3', count: 0 },
  { emoji: '🔥', type: 'fire', color: 'orange-3', count: 0 },
  { emoji: '🎸', type: 'guitar', color: 'purple-3', count: 0 },
  { emoji: '⚡', type: 'electric', color: 'yellow-3', count: 0 },
  { emoji: '🎵', type: 'music', color: 'blue-3', count: 0 },
  { emoji: '🔊', type: 'loud', color: 'teal-3', count: 0 },
  { emoji: '😎', type: 'cool', color: 'indigo-3', count: 0 },
  { emoji: '🙌', type: 'praise', color: 'cyan-3', count: 0 }
])

const quickComments = ref([
  '¡Increíble!',
  '¡Bravo!',
  '¡Qué voz!',
  '¡Más fuerte!',
  '¡Espectacular!',
  '¡Idolo!',
  '¡Idola!',
  '¡Grande Maestro!'
])

const recentReaction = ref('')

// Computed para obtener datos parseados de la performance actual
const currentSong = computed(() => {
  if (!currentPerformance.value) return null
  return queueService.parseTitle(currentPerformance.value.title_raw)
})

const calledSong = computed(() => {
  if (!calledPerformance.value) return null
  return queueService.parseTitle(calledPerformance.value.title_raw)
})

const hasYouTubeVideo = computed(() => {
  if (!currentPerformance.value) return false
  return queueService.hasYouTubeVideo(currentPerformance.value as QueueEntry)
})

/**
 * Cargar datos del cantante actual desde la cola
 */
async function loadCurrentPerformance() {
  try {
    if (!tenantId.value) {
      console.warn('No hay tenant configurado')
      return
    }

    // Configurar el tenant en el servicio de cola
    queueService.setTenantId(tenantId.value)
    
    // Obtener cantante actual (performing)
    const current = await queueService.getCurrentPerformer()
    if (current) {
      currentPerformance.value = current as Performance
    } else {
      // Si no hay cantante performing, verificar si hay alguien llamado
      const called = await queueService.getCalledPerformer()
      if (called) {
        calledPerformance.value = called as Performance
        currentPerformance.value = null
      } else {
        currentPerformance.value = null
        calledPerformance.value = null
      }
    }
  } catch (error) {
    console.error('Error al cargar performance actual:', error)
    currentPerformance.value = null
    calledPerformance.value = null
  }
}

/**
 * Enviar una reacción
 */
async function sendReaction(type: Reaction['type']) {
  try {
    
    if (!user.value.isAuthenticated) {
      throw new Error('Debes iniciar sesión para enviar reacciones')
    }

    // Si no está conectado, intentar reconectar automáticamente una vez
    if (!isConnected.value) {
      
      if (tenantId.value) {
        try {
          await reactionsService.connect(tenantId.value)
          isConnected.value = reactionsService.isChannelConnected()
          
          if (isConnected.value) {
          } else {
            throw new Error('No se pudo establecer la conexión')
          }
        } catch (reconnectError) {
          console.warn('⚠️ Error en reconexión automática:', reconnectError)
          throw new Error('No se pudo conectar al sistema de reacciones')
        }
      } else {
        throw new Error('No se encontró configuración del karaoke')
      }
    }

    // Enviar reacción via broadcast
    await reactionsService.sendReaction(type, userName.value)
    
    // Actualizar contador local
    const reaction = reactions.value.find(r => r.type === type)
    if (reaction) {
      reaction.count++
    }
    
    // Efecto visual
    recentReaction.value = type
    setTimeout(() => {
      recentReaction.value = ''
    }, 1000)
    
    // Notificación de éxito
    $q.notify({
      type: 'positive',
      message: `${getReactionEmoji(type)} Reacción enviada`,
      timeout: 1000,
      position: 'bottom'
    })
    
  } catch (error: any) {
    isConnected.value = reactionsService.isChannelConnected()
    $q.notify({
      type: 'negative',
      message: 'Error al enviar reacción',
      caption: error.message,
      icon: 'error',
      position: 'top'
    })
  }
}

/**
 * Enviar un comentario rápido
 */
async function sendComment(comment: string) {
  try {
    
    if (!user.value.isAuthenticated) {
      throw new Error('Debes iniciar sesión para enviar comentarios')
    }

    // Si no está conectado, intentar reconectar automáticamente una vez
    if (!isConnected.value) {
      
      if (tenantId.value) {
        try {
          await reactionsService.connect(tenantId.value)
          isConnected.value = reactionsService.isChannelConnected()
          
          if (isConnected.value) {
          } else {
            throw new Error('No se pudo establecer la conexión')
          }
        } catch (reconnectError) {
          console.warn('⚠️ Error en reconexión automática:', reconnectError)
          throw new Error('No se pudo conectar al sistema de reacciones')
        }
      } else {
        throw new Error('No se encontró configuración del karaoke')
      }
    }

    await reactionsService.sendComment(comment, userName.value)
    
    $q.notify({
      type: 'positive',
      message: '💬 Comentario enviado',
      timeout: 1000,
      position: 'bottom'
    })
    
  } catch (error: any) {
    isConnected.value = reactionsService.isChannelConnected()
    $q.notify({
      type: 'negative',
      message: 'Error al enviar comentario',
      caption: error.message,
      icon: 'error',
      position: 'top'
    })
  }
}

function getReactionEmoji(type: string): string {
  const reaction = reactions.value.find(r => r.type === type)
  return reaction ? reaction.emoji : '👍'
}

/**
 * Obtener tooltip descriptivo para cada tipo de reacción
 */
function getReactionTooltip(type: string): string {
  const tooltips: Record<string, string> = {
    love: 'Me encanta ❤️',
    clap: 'Aplausos 👏',
    rock: 'Rock and roll 🤘',
    mindblown: 'Impresionante 🤩',
    fire: 'Está en fuego 🔥',
    guitar: 'Guitarra épica 🎸',
    electric: 'Energía eléctrica ⚡',
    music: 'Gran música 🎵',
    amazing: 'Increíble ⭐',
    cool: 'Genial 😎',
    wow: 'Wow 😲',
    praise: 'Bravo 👨‍🎤',
    loud: 'A todo volumen 📢'
  }
  
  return tooltips[type] || 'Reacción'
}

/**
 * Redirigir a la página principal para iniciar sesión
 */
function redirectToHome() {
  navigateWithTenant('/')
}

let performanceInterval: ReturnType<typeof setInterval> | undefined
let connectionCheckInterval: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  isConnected.value = reactionsService.isChannelConnected()
  void loadCurrentPerformance()
  performanceInterval = setInterval(loadCurrentPerformance, 5000)
  connectionCheckInterval = setInterval(() => {
    isConnected.value = reactionsService.isChannelConnected()
  }, 3000)
})

onUnmounted(() => {
  clearInterval(performanceInterval)
  clearInterval(connectionCheckInterval)
})
</script>

<style src="../styles/pages/ReaccionesPage.scss" scoped></style>
