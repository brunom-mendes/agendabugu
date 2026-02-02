"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { parseIcs } from "@/lib/ics/parser"
import { extractClientFromEvent } from "@/lib/ics/extract-client"
import type { EventType, EventStatus } from "@/types"

const ICS_UID_PREFIX = "ics:"

export interface ImportIcsResult {
  success: boolean
  eventsCreated: number
  eventsSkipped: number
  clientsCreated: number
  clientsMatched: number
  errors: string[]
}

function detectEventType(title: string): EventType {
  const lower = title.toLowerCase()
  if (lower.includes("aniversário") || lower.includes("niver")) return "birthday"
  if (lower.includes("casamento") || lower.includes("noiv")) return "wedding"
  if (lower.includes("chá de bebê") || lower.includes("chá de frald")) return "baby_shower"
  if (lower.includes("formatura") || lower.includes("colação")) return "graduation"
  if (lower.includes("corporativ") || lower.includes("empresa") || lower.includes("reunião")) return "corporate"
  if (lower.includes("confraternização") || lower.includes("encontro") || lower.includes("happy hour")) return "reunion"
  return "other"
}

function getEventStatus(startDate: string): EventStatus {
  const start = new Date(startDate)
  const now = new Date()
  if (start.toDateString() === now.toDateString()) return "today"
  if (start < now) return "completed"
  return "upcoming"
}

export async function importFromIcs(icsContent: string): Promise<ImportIcsResult> {
  const supabase = await createClient()
  const result: ImportIcsResult = {
    success: false,
    eventsCreated: 0,
    eventsSkipped: 0,
    clientsCreated: 0,
    clientsMatched: 0,
    errors: [],
  }

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      result.errors.push("Usuário não autenticado")
      return result
    }

    const events = parseIcs(icsContent)
    if (events.length === 0) {
      result.errors.push("Nenhum evento encontrado no arquivo ICS")
      return result
    }

    const icsUidPrefix = ICS_UID_PREFIX
    const { data: existingEvents } = await supabase
      .from("events")
      .select("google_event_id")
      .eq("user_id", user.id)
      .like("google_event_id", icsUidPrefix + "%")

    const existingUids = new Set(
      existingEvents?.map((e) => e.google_event_id) || []
    )

    for (const icsEvent of events) {
      const externalId = icsUidPrefix + icsEvent.uid
      if (existingUids.has(externalId)) {
        result.eventsSkipped++
        continue
      }

      const clientInfo = extractClientFromEvent(icsEvent)
      let clientId: string | null = null

      if (clientInfo.phone) {
        const { data: existingClient } = await supabase
          .from("clients")
          .select("id")
          .eq("user_id", user.id)
          .eq("phone", clientInfo.phone)
          .single()
        if (existingClient) {
          clientId = existingClient.id
          result.clientsMatched++
        }
      }

      if (!clientId && clientInfo.name) {
        const { data: byName } = await supabase
          .from("clients")
          .select("id")
          .eq("user_id", user.id)
          .ilike("name", clientInfo.name.trim().slice(0, 50))
          .limit(1)
          .single()
        if (byName) {
          clientId = byName.id
          result.clientsMatched++
        }
      }

      if (!clientId) {
        const { data: newClient, error: clientError } = await supabase
          .from("clients")
          .insert({
            user_id: user.id,
            name: clientInfo.name.slice(0, 255),
            phone: clientInfo.phone,
            email: null,
            relationship_stage: "new",
          })
          .select("id")
          .single()
        if (clientError) {
          result.errors.push(`Cliente "${clientInfo.name}": ${clientError.message}`)
          continue
        }
        clientId = newClient?.id ?? null
        if (clientId) result.clientsCreated++
      }

      const status = getEventStatus(icsEvent.startDate)
      const eventType = detectEventType(icsEvent.summary)

      const { error: eventError } = await supabase
        .from("events")
        .insert({
          user_id: user.id,
          client_id: clientId,
          google_event_id: externalId,
          title: icsEvent.summary.slice(0, 500),
          description: icsEvent.description.slice(0, 2000) || null,
          start_date: icsEvent.startDate,
          end_date: icsEvent.endDate,
          event_type: eventType,
          status,
          guests_count: clientInfo.guestsCount,
        })

      if (eventError) {
        result.errors.push(`Evento "${icsEvent.summary}": ${eventError.message}`)
        continue
      }

      result.eventsCreated++
      existingUids.add(externalId)
    }

    result.success = result.errors.length === 0
    revalidatePath("/dashboard")
    revalidatePath("/eventos")
    revalidatePath("/clientes")
    return result
  } catch (err) {
    result.errors.push(`Erro na importação: ${err}`)
    return result
  }
}
