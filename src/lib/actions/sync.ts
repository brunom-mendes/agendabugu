"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import {
  listCalendarEvents,
  refreshGoogleAccessToken,
  parseGoogleDateTime,
  type GoogleCalendarEvent,
} from "@/lib/google/calendar"
import type { EventType, EventStatus } from "@/types"

interface SyncResult {
  success: boolean
  eventsCreated: number
  eventsUpdated: number
  clientsCreated: number
  errors: string[]
}

export async function syncGoogleCalendar(): Promise<SyncResult> {
  const supabase = await createClient()
  
  const result: SyncResult = {
    success: false,
    eventsCreated: 0,
    eventsUpdated: 0,
    clientsCreated: 0,
    errors: [],
  }

  try {
    // Obter usuário e session
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      result.errors.push("Usuário não autenticado")
      return result
    }

    // Obter refresh token do usuário
    const { data: userProfile } = await supabase
      .from("users")
      .select("google_refresh_token")
      .eq("id", session.user.id)
      .single()

    let accessToken = session.provider_token

    // Se não temos access token na sessão, tentar renovar
    if (!accessToken && userProfile?.google_refresh_token) {
      try {
        accessToken = await refreshGoogleAccessToken(userProfile.google_refresh_token)
      } catch (error) {
        result.errors.push("Erro ao renovar token do Google. Faça login novamente.")
        return result
      }
    }

    if (!accessToken) {
      result.errors.push("Token de acesso não disponível. Faça login novamente.")
      return result
    }

    // Buscar eventos do Google Calendar
    const { events: googleEvents } = await listCalendarEvents(accessToken, {
      timeMin: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(), // 6 meses atrás
      timeMax: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 3 meses à frente
      maxResults: 250,
    })

    // Buscar eventos existentes para comparação
    const { data: existingEvents } = await supabase
      .from("events")
      .select("google_event_id")
      .eq("user_id", session.user.id)
      .not("google_event_id", "is", null)

    const existingGoogleIds = new Set(
      existingEvents?.map((e) => e.google_event_id) || []
    )

    // Processar cada evento
    for (const googleEvent of googleEvents) {
      try {
        const eventData = mapGoogleEventToLocalEvent(googleEvent, session.user.id)

        if (existingGoogleIds.has(googleEvent.id)) {
          // Atualizar evento existente
          const { error } = await supabase
            .from("events")
            .update({
              title: eventData.title,
              description: eventData.description,
              start_date: eventData.start_date,
              end_date: eventData.end_date,
              location: eventData.location,
              status: eventData.status,
            })
            .eq("google_event_id", googleEvent.id)
            .eq("user_id", session.user.id)

          if (error) {
            result.errors.push(`Erro ao atualizar evento "${googleEvent.summary}": ${error.message}`)
          } else {
            result.eventsUpdated++
          }
        } else {
          // Criar novo evento
          const { data: newEvent, error } = await supabase
            .from("events")
            .insert(eventData)
            .select()
            .single()

          if (error) {
            result.errors.push(`Erro ao criar evento "${googleEvent.summary}": ${error.message}`)
          } else {
            result.eventsCreated++

            // Tentar criar/vincular cliente baseado nos attendees
            if (googleEvent.attendees && googleEvent.attendees.length > 0) {
              const clientResult = await findOrCreateClient(
                supabase,
                session.user.id,
                googleEvent.attendees[0],
                newEvent.id
              )
              if (clientResult.created) {
                result.clientsCreated++
              }
            }
          }
        }
      } catch (error) {
        result.errors.push(`Erro ao processar evento "${googleEvent.summary}": ${error}`)
      }
    }

    result.success = result.errors.length === 0

    // Revalidar caches
    revalidatePath("/dashboard")
    revalidatePath("/eventos")
    revalidatePath("/clientes")

    return result
  } catch (error) {
    result.errors.push(`Erro geral na sincronização: ${error}`)
    return result
  }
}

function mapGoogleEventToLocalEvent(
  googleEvent: GoogleCalendarEvent,
  userId: string
) {
  const startDate = parseGoogleDateTime(
    googleEvent.start.dateTime,
    googleEvent.start.date
  )
  const endDate = parseGoogleDateTime(
    googleEvent.end.dateTime,
    googleEvent.end.date
  )

  // Determinar status baseado na data
  const now = new Date()
  const eventStart = new Date(startDate)
  let status: EventStatus = "upcoming"

  if (eventStart.toDateString() === now.toDateString()) {
    status = "today"
  } else if (eventStart < now) {
    status = "completed"
  }

  // Tentar detectar tipo de evento pelo título
  const eventType = detectEventType(googleEvent.summary)

  return {
    user_id: userId,
    google_event_id: googleEvent.id,
    title: googleEvent.summary,
    description: googleEvent.description || null,
    start_date: startDate,
    end_date: endDate,
    location: googleEvent.location || null,
    event_type: eventType,
    status,
    guests_count: googleEvent.attendees?.length || null,
  }
}

function detectEventType(title: string): EventType {
  const lowerTitle = title.toLowerCase()

  if (lowerTitle.includes("aniversário") || lowerTitle.includes("niver")) {
    return "birthday"
  }
  if (lowerTitle.includes("casamento") || lowerTitle.includes("noiv")) {
    return "wedding"
  }
  if (lowerTitle.includes("chá de bebê") || lowerTitle.includes("chá de frald")) {
    return "baby_shower"
  }
  if (lowerTitle.includes("formatura") || lowerTitle.includes("colação")) {
    return "graduation"
  }
  if (
    lowerTitle.includes("corporativ") ||
    lowerTitle.includes("empresa") ||
    lowerTitle.includes("reunião")
  ) {
    return "corporate"
  }
  if (
    lowerTitle.includes("confraternização") ||
    lowerTitle.includes("encontro") ||
    lowerTitle.includes("happy hour")
  ) {
    return "reunion"
  }

  return "other"
}

async function findOrCreateClient(
  supabase: any,
  userId: string,
  attendee: { email: string; displayName?: string },
  eventId: string
): Promise<{ clientId: string; created: boolean }> {
  // Primeiro, tentar encontrar cliente existente pelo email
  const { data: existingClient } = await supabase
    .from("clients")
    .select("id")
    .eq("user_id", userId)
    .eq("email", attendee.email)
    .single()

  if (existingClient) {
    // Vincular evento ao cliente existente
    await supabase
      .from("events")
      .update({ client_id: existingClient.id })
      .eq("id", eventId)

    return { clientId: existingClient.id, created: false }
  }

  // Criar novo cliente
  const { data: newClient, error } = await supabase
    .from("clients")
    .insert({
      user_id: userId,
      name: attendee.displayName || attendee.email.split("@")[0],
      email: attendee.email,
      relationship_stage: "new",
    })
    .select()
    .single()

  if (error) {
    console.error("Erro ao criar cliente:", error)
    return { clientId: "", created: false }
  }

  // Vincular evento ao novo cliente
  await supabase
    .from("events")
    .update({ client_id: newClient.id })
    .eq("id", eventId)

  return { clientId: newClient.id, created: true }
}

export async function getSyncStatus() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from("users")
    .select("google_refresh_token, updated_at")
    .eq("id", user.id)
    .single()

  const { count: totalEvents } = await supabase
    .from("events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .not("google_event_id", "is", null)

  return {
    hasGoogleConnection: !!profile?.google_refresh_token,
    totalSyncedEvents: totalEvents || 0,
    lastSync: profile?.updated_at,
  }
}
