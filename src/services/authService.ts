import { supabaseService } from './supabaseService'
import { logger } from '../config'

export interface AuthUser {
  id: string
  email: string | null
  /** Nombre proveniente del proveedor de autenticación (Google) o del login guest inicial */
  authName: string
  /** Avatar proveniente del proveedor de autenticación (Google) o del login guest inicial */
  authAvatar: string
  /** Nombre artístico/visible dentro del app (editable, por defecto igual a authName) */
  name: string
  avatar: string
  provider: 'google' | 'guest'
  isAuthenticated: boolean
}

/**
 * Servicio de autenticación para KaraQR Singer
 * Maneja tanto autenticación OAuth (Google) como invitados
 */
class AuthService {
  
  /**
   * Extraer datos del usuario desde la información de OAuth de Google
   * Google proporciona estos campos en user_metadata:
   * - name, full_name: Nombre completo del usuario
   * - avatar_url, picture: URL de la foto de perfil
   * - email: Correo electrónico
   */
  private extractUserFromOAuth(oauthUser: any): AuthUser {
    const metadata = oauthUser.user_metadata || {}
    
    // Intentar obtener el nombre en este orden de prioridad
    const authName = metadata.name || 
                 metadata.full_name || 
                 metadata.given_name || 
                 oauthUser.email?.split('@')[0] || 
                 'Usuario'
    
    // Intentar obtener el avatar en este orden de prioridad
    // Google generalmente usa 'avatar_url' o 'picture'
    const authAvatar = metadata.avatar_url || 
                   metadata.picture || 
                   metadata.photo ||
                   (oauthUser.identities && oauthUser.identities[0]?.identity_data?.avatar_url) ||
                   (oauthUser.identities && oauthUser.identities[0]?.identity_data?.picture) ||
                   'https://cdn.quasar.dev/img/avatar.png'
    

    // Mantener nombre artístico si el usuario ya lo personalizó anteriormente.
    // Nota: authService a veces sobreescribe localStorage al refrescar sesión OAuth.
    // Aquí preservamos el nombre artístico almacenado.
    let stageName = authName
    let stageAvatar = authAvatar
    try {
      const existingRaw = localStorage.getItem('karaqr-user')
      if (existingRaw) {
        const existing = JSON.parse(existingRaw)
        const existingId = existing?.id
        const existingStageName = (existing?.name || existing?.artistName || '').toString().trim()
        const existingStageAvatar = (existing?.avatar || '').toString().trim()
        if (existingId && existingId === oauthUser.id && existingStageName) {
          stageName = existingStageName
        }
        if (existingId && existingId === oauthUser.id && existingStageAvatar) {
          stageAvatar = existingStageAvatar
        }
      }
    } catch {
      // Ignorar: si el storage está corrupto, se reescribe con datos válidos.
    }
    
    return {
      id: oauthUser.id,
      email: oauthUser.email || null,
      authName: authName,
      authAvatar: authAvatar,
      name: stageName,
      avatar: stageAvatar,
      provider: 'google',
      isAuthenticated: true
    }
  }
  
  /**
   * Iniciar sesión con Google
   */
  async loginWithGoogle(): Promise<{ success: boolean; error?: any }> {
    try {
      logger.info('🔐 Iniciando login con Google...')
      
      const { error } = await supabaseService.signInWithGoogle()
      
      if (error) {
        logger.error('❌ Error en login con Google:')
        return { success: false, error }
      }

      logger.info('✅ Redirección a Google OAuth iniciada')
      return { success: true }
    } catch (error) {
      logger.error('❌ Excepción en loginWithGoogle:')
      return { success: false, error }
    }
  }

  getGuest(): AuthUser | null {
    try {
      const saved = JSON.parse(localStorage.getItem('karaqr-user') ?? 'null')
      const name = saved?.name || saved?.artistName
      if (!saved || !(saved.provider === 'guest' || (!saved.provider && saved.id?.startsWith?.('guest_')))
          || typeof name !== 'string' || !name.trim() || typeof saved.avatar !== 'string' || !saved.avatar) {
        return null
      }
      return {
        id: saved.id || `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
        name: name.trim(),
        avatar: saved.avatar,
        authName: saved.authName || saved.sessionName || name.trim(),
        authAvatar: saved.authAvatar || saved.avatar,
        email: null,
        provider: 'guest',
        isAuthenticated: true
      }
    } catch {
      return null
    }
  }

  async logout(hasGoogleSession: boolean): Promise<void> {
    if (hasGoogleSession) {
      const { error } = await supabaseService.signOut()
      if (error) throw error
    }
    localStorage.removeItem('karaqr-user')
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return supabaseService.onAuthStateChange((_event, session) => {
      callback(session?.user ? this.extractUserFromOAuth(session.user) : null)
    })
  }
}

export const authService = new AuthService()
export default authService
