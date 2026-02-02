export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          avatar_url: string | null
          google_refresh_token: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name?: string | null
          avatar_url?: string | null
          google_refresh_token?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          avatar_url?: string | null
          google_refresh_token?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          phone: string | null
          email: string | null
          notes: string | null
          relationship_stage: string
          first_event_date: string | null
          last_event_date: string | null
          total_events: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          phone?: string | null
          email?: string | null
          notes?: string | null
          relationship_stage?: string
          first_event_date?: string | null
          last_event_date?: string | null
          total_events?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          phone?: string | null
          email?: string | null
          notes?: string | null
          relationship_stage?: string
          first_event_date?: string | null
          last_event_date?: string | null
          total_events?: number
          created_at?: string
          updated_at?: string
        }
      }
      events: {
        Row: {
          id: string
          user_id: string
          client_id: string | null
          google_event_id: string | null
          title: string
          description: string | null
          start_date: string
          end_date: string
          event_type: string
          status: string
          memory: string | null
          location: string | null
          guests_count: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id?: string | null
          google_event_id?: string | null
          title: string
          description?: string | null
          start_date: string
          end_date: string
          event_type?: string
          status?: string
          memory?: string | null
          location?: string | null
          guests_count?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string | null
          google_event_id?: string | null
          title?: string
          description?: string | null
          start_date?: string
          end_date?: string
          event_type?: string
          status?: string
          memory?: string | null
          location?: string | null
          guests_count?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      rituals: {
        Row: {
          id: string
          event_id: string
          ritual_type: string
          scheduled_date: string
          completed: boolean
          completed_at: string | null
          message_template: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          event_id: string
          ritual_type: string
          scheduled_date: string
          completed?: boolean
          completed_at?: string | null
          message_template?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          ritual_type?: string
          scheduled_date?: string
          completed?: boolean
          completed_at?: string | null
          message_template?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      event_notes: {
        Row: {
          id: string
          event_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          event_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          content?: string
          created_at?: string
        }
      }
      client_tags: {
        Row: {
          id: string
          client_id: string
          tag_name: string
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          tag_name: string
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          tag_name?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
