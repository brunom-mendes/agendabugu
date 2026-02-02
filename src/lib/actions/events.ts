"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { Event, EventType, EventStatus, EventWithClient } from "@/types"

export async function getEvents(filters?: {
  status?: EventStatus
  clientId?: string
  startDate?: string
  endDate?: string
}) {
  const supabase = await createClient()
  
  let query = supabase
    .from("events")
    .select(`
      *,
      client:clients(*)
    `)
    .order("start_date", { ascending: true })

  if (filters?.status) {
    query = query.eq("status", filters.status)
  }
  if (filters?.clientId) {
    query = query.eq("client_id", filters.clientId)
  }
  if (filters?.startDate) {
    query = query.gte("start_date", filters.startDate)
  }
  if (filters?.endDate) {
    query = query.lte("start_date", filters.endDate)
  }

  const { data, error } = await query

  if (error) throw error
  return data as EventWithClient[]
}

export async function getUpcomingEvents(limit = 5) {
  const supabase = await createClient()
  const now = new Date().toISOString()
  
  const { data, error } = await supabase
    .from("events")
    .select(`
      *,
      client:clients(*)
    `)
    .gte("start_date", now)
    .in("status", ["upcoming", "today"])
    .order("start_date", { ascending: true })
    .limit(limit)

  if (error) throw error
  return data as EventWithClient[]
}

export async function getRecentEvents(limit = 5) {
  const supabase = await createClient()
  const now = new Date().toISOString()
  
  const { data, error } = await supabase
    .from("events")
    .select(`
      *,
      client:clients(*)
    `)
    .lt("start_date", now)
    .eq("status", "completed")
    .order("start_date", { ascending: false })
    .limit(limit)

  if (error) throw error
  return data as EventWithClient[]
}

export async function getEvent(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("events")
    .select(`
      *,
      client:clients(*)
    `)
    .eq("id", id)
    .single()

  if (error) throw error
  return data as EventWithClient
}

export async function createEvent(data: {
  title: string
  description?: string
  start_date: string
  end_date: string
  event_type?: EventType
  client_id?: string
  location?: string
  guests_count?: number
  google_event_id?: string
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Não autenticado")

  // Determinar status baseado na data
  const now = new Date()
  const startDate = new Date(data.start_date)
  let status: EventStatus = "upcoming"
  
  if (startDate.toDateString() === now.toDateString()) {
    status = "today"
  } else if (startDate < now) {
    status = "completed"
  }

  const { data: newEvent, error } = await supabase
    .from("events")
    .insert({
      user_id: user.id,
      title: data.title,
      description: data.description,
      start_date: data.start_date,
      end_date: data.end_date,
      event_type: data.event_type || "other",
      status,
      client_id: data.client_id,
      location: data.location,
      guests_count: data.guests_count,
      google_event_id: data.google_event_id,
    })
    .select()
    .single()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/eventos")
  
  return newEvent as Event
}

export async function updateEvent(
  id: string,
  data: Partial<{
    title: string
    description: string
    start_date: string
    end_date: string
    event_type: EventType
    status: EventStatus
    client_id: string
    location: string
    guests_count: number
    memory: string
  }>
) {
  const supabase = await createClient()
  
  const { data: updatedEvent, error } = await supabase
    .from("events")
    .update(data)
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/eventos")
  revalidatePath(`/eventos/${id}`)
  
  return updatedEvent as Event
}

export async function deleteEvent(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from("events")
    .delete()
    .eq("id", id)

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/eventos")
}

export async function addEventMemory(id: string, memory: string) {
  return updateEvent(id, { memory })
}

export async function linkEventToClient(eventId: string, clientId: string) {
  return updateEvent(eventId, { client_id: clientId })
}

export async function getEventStats() {
  const supabase = await createClient()
  
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  const [upcoming, recent, total] = await Promise.all([
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .gte("start_date", now.toISOString())
      .lte("start_date", thirtyDaysFromNow.toISOString())
      .in("status", ["upcoming", "today"]),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .gte("start_date", thirtyDaysAgo.toISOString())
      .lt("start_date", now.toISOString())
      .eq("status", "completed"),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true }),
  ])

  return {
    upcoming: upcoming.count || 0,
    recent: recent.count || 0,
    total: total.count || 0,
  }
}
