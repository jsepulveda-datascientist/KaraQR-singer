import { createClient, SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'
import config, { logger } from '../config'

/**
 * Servicio de Supabase para la aplicación KaraQR Singer
 * Proporciona acceso a la base de datos y autenticación
 */
export class SupabaseService {
  private client: SupabaseClient<Database>
  private static instance: SupabaseService

  constructor() {
    const supabaseUrl = config.supabase.url
    const supabaseKey = config.supabase.anonKey

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Variables de entorno de Supabase no configuradas')
    }

    logger.info('Inicializando Supabase client:', {
      url: supabaseUrl,
      hasKey: !!supabaseKey
    })

    this.client = createClient<Database>(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true  // Necesario para OAuth callbacks
      }
    })
  }

  /**
   * Obtener instancia singleton
   */
  static getInstance(): SupabaseService {
    if (!SupabaseService.instance) {
      SupabaseService.instance = new SupabaseService()
    }
    return SupabaseService.instance
  }

  /**
   * Obtener el cliente de Supabase
   */
  getClient(): SupabaseClient<Database> {
    return this.client
  }

  /**
   * Verificar la conexión con Supabase
   */
  async testConnection(): Promise<boolean> {
    try {
      // Usar una consulta simple para verificar conectividad
      // Sin contar registros, solo verificar que la tabla existe y es accesible
      const { data, error } = await this.client
        .from('queue')
        .select('id')
        .limit(1)

      if (error) {
        logger.error('Error en test de conexión:', error)
        return false
      }

      logger.info('Conexión a Supabase exitosa:', {
        connected: true,
        recordsReturned: data ? data.length : 0
      })
      return true
    } catch (error) {
      logger.error('Error al conectar con Supabase:', error)
      return false
    }
  }

  /**
   * Obtener información de la sesión actual
   */
  async getSession() {
    const { data: { session }, error } = await this.client.auth.getSession()
    if (error) {
      logger.error('Error al obtener sesión:', error)
    }
    return session
  }

  /**
   * Iniciar sesión con Google OAuth
   */
  async signInWithGoogle(redirectTo?: string) {
    try {
      const { data, error } = await this.client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectTo || `${window.location.origin}/auth/callback`
        }
      })

      if (error) {
        logger.error('Error en login con Google:')
        throw error
      }

      return { data, error: null }
    } catch (error) {
      logger.error('Excepción en signInWithGoogle:')
      return { data: null, error }
    }
  }

  /**
   * Cerrar sesión
   */
  async signOut() {
    try {
      const { error } = await this.client.auth.signOut()
      if (error) {
        logger.error('Error al cerrar sesión:')
        throw error
      }
      logger.info('Sesión cerrada exitosamente')
      return { error: null }
    } catch (error) {
      logger.error('Excepción en signOut:')
      return { error }
    }
  }

  /**
   * Obtener usuario actual de la sesión
   */
  async getCurrentUser() {
    try {
      const { data: { user }, error } = await this.client.auth.getUser()
      if (error) {
        logger.error('Error al obtener usuario:', error)
        return null
      }
      return user
    } catch (error) {
      logger.error('Excepción en getCurrentUser:', error)
      return null
    }
  }

  /**
   * Escuchar cambios en el estado de autenticación
   */
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return this.client.auth.onAuthStateChange(callback)
  }

  // ==================== FAVORITE SONGS ====================

  /**
   * Obtener todas las canciones favoritas del usuario
   */
  async getFavoriteSongs(userId: string) {
    try {
      const { data, error } = await this.client
        .from('favorite_songs')
        .select('id, user_id, song_title, artist_name, youtube_url, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        logger.error('Error al obtener canciones favoritas:', error)
        throw error
      }

      return data
    } catch (error) {
      logger.error('Excepción en getFavoriteSongs:', error)
      throw error
    }
  }

  /**
   * Agregar una canción a favoritos
   */
  async addFavoriteSong(userId: string, songTitle: string, artistName: string, youtubeUrl?: string) {
    try {
      const { data, error } = await this.client
        .from('favorite_songs')
        .insert({
          user_id: userId,
          song_title: songTitle,
          artist_name: artistName,
          youtube_url: youtubeUrl || null
        })
        .select('id, user_id, song_title, artist_name, youtube_url, created_at')
        .single()

      if (error) {
        logger.error('Error al agregar canción favorita:', error)
        throw error
      }

      logger.info('✅ Canción agregada a favoritos:', data)
      return data
    } catch (error) {
      logger.error('Excepción en addFavoriteSong:', error)
      throw error
    }
  }

  /**
   * Actualizar una canción favorita
   */
  async updateFavoriteSong(id: string, songTitle: string, artistName: string, youtubeUrl?: string) {
    try {
      const { data, error } = await this.client
        .from('favorite_songs')
        .update({
          song_title: songTitle,
          artist_name: artistName,
          youtube_url: youtubeUrl || null
        })
        .eq('id', id)
        .select('id, user_id, song_title, artist_name, youtube_url, created_at')
        .single()

      if (error) {
        logger.error('Error al actualizar canción favorita:', error)
        throw error
      }

      logger.info('✅ Canción actualizada:', data)
      return data
    } catch (error) {
      logger.error('Excepción en updateFavoriteSong:', error)
      throw error
    }
  }

  /**
   * Eliminar una canción de favoritos
   */
  async deleteFavoriteSong(id: string) {
    try {
      const { error } = await this.client
        .from('favorite_songs')
        .delete()
        .eq('id', id)

      if (error) {
        logger.error('Error al eliminar canción favorita:', error)
        throw error
      }

      logger.info('✅ Canción eliminada de favoritos')
    } catch (error) {
      logger.error('Excepción en deleteFavoriteSong:', error)
      throw error
    }
  }

  // ==================== TENANT SETTINGS ====================

  /**
   * Obtener si la cola está abierta/cerrada para envío de temas.
   *
   * Lee `tenants.queue_open` (boolean) desde Supabase.
   * - Devuelve `true`/`false` según el valor persistido.
   * - Si el tenant no existe o hay error de consulta, lanza error.
   */
  async getTenantQueueOpen(tenantId: string): Promise<boolean> {
    if (!tenantId?.trim()) {
      throw new Error('Tenant inválido')
    }

    const { data, error } = await this.client
      .from('tenants')
      .select('queue_open')
      .eq('id', tenantId.trim())
      .single()

    if (error) {
      logger.error('Error al obtener queue_open del tenant:', { tenantId, error })
      throw error
    }

    const queueOpen = data?.queue_open
    if (typeof queueOpen !== 'boolean') {
      throw new Error('El tenant no tiene configurado queue_open')
    }

    return queueOpen
  }
}

// Exportar instancia singleton
export const supabaseService = SupabaseService.getInstance()
export default supabaseService
