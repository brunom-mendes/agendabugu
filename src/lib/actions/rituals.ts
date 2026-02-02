"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { Ritual, RitualType, RitualWithEvent } from "@/types"

export async function getRituals(filters?: {
  completed?: boolean
  eventId?: string
}) {
  const supabase = await createClient()
  
  let query = supabase
    .from("rituals")
    .select(`
      *,
      event:events(
        *,
        client:clients(*)
      )
    `)
    .order("scheduled_date", { ascending: true })

  if (filters?.completed !== undefined) {
    query = query.eq("completed", filters.completed)
  }
  if (filters?.eventId) {
    query = query.eq("event_id", filters.eventId)
  }

  const { data, error } = await query

  if (error) throw error
  return data as RitualWithEvent[]
}

export async function getPendingRituals(limit = 10) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("rituals")
    .select(`
      *,
      event:events(
        *,
        client:clients(*)
      )
    `)
    .eq("completed", false)
    .order("scheduled_date", { ascending: true })
    .limit(limit)

  if (error) throw error
  return data as RitualWithEvent[]
}

export async function getOverdueRituals() {
  const supabase = await createClient()
  const now = new Date().toISOString()
  
  const { data, error } = await supabase
    .from("rituals")
    .select(`
      *,
      event:events(
        *,
        client:clients(*)
      )
    `)
    .eq("completed", false)
    .lt("scheduled_date", now)
    .order("scheduled_date", { ascending: true })

  if (error) throw error
  return data as RitualWithEvent[]
}

export async function createRitual(data: {
  event_id: string
  ritual_type: RitualType
  scheduled_date: string
  message_template?: string
  notes?: string
}) {
  const supabase = await createClient()
  
  const { data: newRitual, error } = await supabase
    .from("rituals")
    .insert({
      event_id: data.event_id,
      ritual_type: data.ritual_type,
      scheduled_date: data.scheduled_date,
      message_template: data.message_template,
      notes: data.notes,
    })
    .select()
    .single()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/rituais")
  
  return newRitual as Ritual
}

export async function completeRitual(id: string, notes?: string) {
  const supabase = await createClient()
  
  const { data: updatedRitual, error } = await supabase
    .from("rituals")
    .update({
      completed: true,
      completed_at: new Date().toISOString(),
      notes: notes,
    })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/rituais")
  
  return updatedRitual as Ritual
}

export async function deleteRitual(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from("rituals")
    .delete()
    .eq("id", id)

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/rituais")
}

export async function createDefaultRituals(eventId: string, eventDate: string) {
  const supabase = await createClient()
  const date = new Date(eventDate)
  
  // Rituais padrão:
  // 1. Agradecimento - 1 dia após
  // 2. Lembrança - 30 dias após
  // 3. Aniversário do evento - 1 ano após
  
  const rituals = [
    {
      event_id: eventId,
      ritual_type: "thank_you" as RitualType,
      scheduled_date: new Date(date.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      message_template: "Olá! Espero que tenha sido uma experiência especial. Gostaríamos de agradecer pela confiança!",
    },
    {
      event_id: eventId,
      ritual_type: "memory" as RitualType,
      scheduled_date: new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      message_template: "Olá! Faz um mês desde o seu evento. Esperamos que as boas memórias ainda estejam presentes!",
    },
    {
      event_id: eventId,
      ritual_type: "anniversary" as RitualType,
      scheduled_date: new Date(date.setFullYear(date.getFullYear() + 1)).toISOString(),
      message_template: "Parabéns! Faz um ano desde o seu evento conosco. Que tal celebrar novamente?",
    },
  ]

  const { data, error } = await supabase
    .from("rituals")
    .insert(rituals)
    .select()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/rituais")
  
  return data as Ritual[]
}

export async function getRitualStats() {
  const supabase = await createClient()
  
  const now = new Date()
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  const [pending, overdue, upcoming] = await Promise.all([
    supabase
      .from("rituals")
      .select("id", { count: "exact", head: true })
      .eq("completed", false),
    supabase
      .from("rituals")
      .select("id", { count: "exact", head: true })
      .eq("completed", false)
      .lt("scheduled_date", now.toISOString()),
    supabase
      .from("rituals")
      .select("id", { count: "exact", head: true })
      .eq("completed", false)
      .gte("scheduled_date", now.toISOString())
      .lte("scheduled_date", sevenDaysFromNow.toISOString()),
  ])

  return {
    pending: pending.count || 0,
    overdue: overdue.count || 0,
    upcoming: upcoming.count || 0,
  }
}
