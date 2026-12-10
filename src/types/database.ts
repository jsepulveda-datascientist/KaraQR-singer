/**
 * Contrato de las tablas de Singer contrastado con information_schema.columns
 * en Supabase. Los valores del enum se toman de la migración inicial.
 */
type QueueStatus = 'waiting' | 'called' | 'performing' | 'done'

type QueueRow = {
  id: string
  tenant_id: string
  name: string
  title_raw: string
  youtube_url: string | null
  status: QueueStatus
  created_at: string
}

type FavoriteSongRow = {
  id: string
  user_id: string
  song_title: string
  artist_name: string
  youtube_url: string | null
  created_at: string
}

type TenantRow = {
  id: string
  display_name: string
  primary_hex: string | null
  accent_hex: string | null
  logo_url: string | null
  created_at: string
  queue_open: boolean
}

type Table<Row, Insert> = {
  Row: Row
  Insert: Insert
  Update: Partial<Row>
  Relationships: []
}

export type Database = {
  public: {
    Tables: {
      queue: Table<
        QueueRow,
        Pick<QueueRow, 'tenant_id' | 'name' | 'title_raw'> &
          Partial<Omit<QueueRow, 'tenant_id' | 'name' | 'title_raw'>>
      >
      favorite_songs: Table<
        FavoriteSongRow,
        Pick<FavoriteSongRow, 'user_id' | 'song_title' | 'artist_name'> &
          Partial<Omit<FavoriteSongRow, 'user_id' | 'song_title' | 'artist_name'>>
      >
      tenants: Table<
        TenantRow,
        Pick<TenantRow, 'id' | 'display_name'> & Partial<Omit<TenantRow, 'id' | 'display_name'>>
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: { queue_status: QueueStatus }
    CompositeTypes: Record<string, never>
  }
}
