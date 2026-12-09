import type { Database } from './database'

export type QueueEntry = Database['public']['Tables']['queue']['Row']
export type QueueStatus = QueueEntry['status']

/**
 * Datos del formulario de solicitud del cantante
 */
export interface SongRequest {
  name: string;      // Nombre del cantante
  title: string;     // Título de la canción
  artist: string;    // Nombre del artista
  youtubeLink?: string; // URL de YouTube (opcional)
}

/**
 * Respuesta del servicio de cola
 */
export interface QueueResponse {
  data: QueueEntry[];
  total: number;
}

/**
 * Estadísticas de la cola
 */
export interface QueueStats {
  waiting: number;
  called: number;
  performing: number;
  done: number;
  total: number;
}
