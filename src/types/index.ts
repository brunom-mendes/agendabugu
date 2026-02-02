// Enums
export type RelationshipStage = 
  | "new"           // Primeiro contato
  | "active"        // Cliente ativo (eventos recentes)
  | "nurturing"     // Em nutrição (aguardando próximo evento)
  | "dormant"       // Dormindo (sem eventos há muito tempo)
  | "vip"           // Cliente VIP (muitos eventos)

export type EventType = 
  | "birthday"      // Aniversário
  | "corporate"     // Evento corporativo
  | "wedding"       // Casamento
  | "baby_shower"   // Chá de bebê
  | "graduation"    // Formatura
  | "reunion"       // Confraternização
  | "other"         // Outro

export type EventStatus = 
  | "upcoming"      // Próximo
  | "today"         // Hoje
  | "completed"     // Realizado
  | "cancelled"     // Cancelado

export type RitualType = 
  | "thank_you"     // Agradecimento (24h após)
  | "memory"        // Lembrança (30 dias após)
  | "anniversary"   // Aniversário do evento (1 ano)
  | "invitation"    // Convite para novo evento

// Database Types
export interface User {
  id: string
  email: string
  name: string | null
  avatar_url: string | null
  google_refresh_token: string | null
  created_at: string
  updated_at: string
}

export interface Client {
  id: string
  user_id: string
  name: string
  phone: string | null
  email: string | null
  notes: string | null
  relationship_stage: RelationshipStage
  first_event_date: string | null
  last_event_date: string | null
  total_events: number
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  user_id: string
  client_id: string | null
  google_event_id: string | null
  title: string
  description: string | null
  start_date: string
  end_date: string
  event_type: EventType
  status: EventStatus
  memory: string | null
  location: string | null
  guests_count: number | null
  created_at: string
  updated_at: string
}

export interface Ritual {
  id: string
  event_id: string
  ritual_type: RitualType
  scheduled_date: string
  completed: boolean
  completed_at: string | null
  message_template: string | null
  notes: string | null
  created_at: string
}

export interface EventNote {
  id: string
  event_id: string
  content: string
  created_at: string
}

export interface ClientTag {
  id: string
  client_id: string
  tag_name: string
  created_at: string
}

// Extended types with relations
export interface EventWithClient extends Event {
  client: Client | null
}

export interface ClientWithEvents extends Client {
  events: Event[]
}

export interface RitualWithEvent extends Ritual {
  event: EventWithClient
}
