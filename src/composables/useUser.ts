import { computed, shallowRef } from 'vue'
import { authService, type AuthUser } from '../services/authService'
import { reactionsService } from '../services/reactionsService'

export const USER_STORAGE_KEY = 'karaqr-user'

const sessionUser = shallowRef<AuthUser | null>(null)
const anonymousUser = {
  id: '', name: '', avatar: '', authName: '', authAvatar: '',
  email: null, provider: '' as const, isAuthenticated: false
}

function saveUser(user: AuthUser) {
  const serialized = JSON.stringify(user)
  try {
    if (localStorage.getItem(USER_STORAGE_KEY) !== serialized) {
      localStorage.setItem(USER_STORAGE_KEY, serialized)
    }
  } catch {
    // La sesión activa puede mantenerse en memoria.
  }
  sessionUser.value = user
}

let initialization: Promise<void> | undefined

export function initializeUserSession(): Promise<void> {
  initialization ??= new Promise<void>(resolve => {
    authService.onAuthStateChange(oauthUser => {
      const hadGoogleSession = sessionUser.value?.provider === 'google'
      if (oauthUser) {
        saveUser(oauthUser)
      } else {
        sessionUser.value = authService.getGuest()
        if (hadGoogleSession) {
          void reactionsService.disconnect()
        }
      }
      resolve()
    })
  })
  return initialization
}

export function refreshGuestSession() {
  if (sessionUser.value?.provider !== 'google') {
    sessionUser.value = authService.getGuest()
  }
}

export function useUser() {
  const user = computed(() => sessionUser.value ?? anonymousUser)
  const userName = computed(() => user.value.name || user.value.authName || 'Invitado')
  const isAuthenticated = computed(() => user.value.isAuthenticated)

  function authenticate(name: string, avatar: string) {
    const trimmedName = name.trim()
    saveUser({
      id: `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      name: trimmedName,
      avatar,
      authName: trimmedName,
      authAvatar: avatar,
      email: null,
      provider: 'guest',
      isAuthenticated: true
    })
  }

  async function logout() {
    const hadGoogleSession = sessionUser.value?.provider === 'google'
    await authService.logout(hadGoogleSession)
    sessionUser.value = null
    if (!hadGoogleSession) await reactionsService.disconnect()
  }

  function updateUserProfile(updates: { name?: string; avatar?: string }) {
    if (sessionUser.value) {
      saveUser({ ...sessionUser.value, ...updates })
    }
  }

  return { user, userName, isAuthenticated, authenticate, logout, updateUserProfile }
}
