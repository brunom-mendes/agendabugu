"use server"

import { revalidatePath } from "next/cache"
import { createClient as createSupabaseClient } from "@/lib/supabase/server"
import type { Client, RelationshipStage } from "@/types"

export async function getClients() {
  const supabase = await createSupabaseClient()
  
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("last_event_date", { ascending: false, nullsFirst: false })

  if (error) throw error
  return data as Client[]
}

export async function getClient(id: string) {
  const supabase = await createSupabaseClient()
  
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single()

  if (error) throw error
  return data as Client
}

export async function getClientWithEvents(id: string) {
  const supabase = await createSupabaseClient()
  
  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single()

  if (clientError) throw clientError

  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("*")
    .eq("client_id", id)
    .order("start_date", { ascending: false })

  if (eventsError) throw eventsError

  return { ...client, events } as Client & { events: Event[] }
}

export async function createClient(data: {
  name: string
  phone?: string
  email?: string
  notes?: string
  relationship_stage?: RelationshipStage
}) {
  const supabase = await createSupabaseClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Não autenticado")

  const { data: newClient, error } = await supabase
    .from("clients")
    .insert({
      user_id: user.id,
      name: data.name,
      phone: data.phone,
      email: data.email,
      notes: data.notes,
      relationship_stage: data.relationship_stage || "new",
    })
    .select()
    .single()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/clientes")
  
  return newClient as Client
}

export async function updateClient(
  id: string,
  data: Partial<{
    name: string
    phone: string
    email: string
    notes: string
    relationship_stage: RelationshipStage
  }>
) {
  const supabase = await createSupabaseClient()
  
  const { data: updatedClient, error } = await supabase
    .from("clients")
    .update(data)
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/clientes")
  revalidatePath(`/clientes/${id}`)
  
  return updatedClient as Client
}

export async function deleteClient(id: string) {
  const supabase = await createSupabaseClient()
  
  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id)

  if (error) throw error
  
  revalidatePath("/dashboard")
  revalidatePath("/clientes")
}

export async function searchClients(query: string) {
  const supabase = await createSupabaseClient()
  
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .or(`name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`)
    .limit(10)

  if (error) throw error
  return data as Client[]
}
