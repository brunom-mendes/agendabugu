"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import type { User } from "@/types"

export async function signInWithGoogle() {
  const supabase = await createClient()
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      scopes: "https://www.googleapis.com/auth/calendar.readonly",
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  })

  if (error) {
    throw error
  }

  if (data.url) {
    redirect(data.url)
  }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getUserProfile(): Promise<User | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single()

  return profile as User | null
}

export async function updateUserProfile(data: {
  name?: string
  avatar_url?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) throw new Error("Não autenticado")

  const { data: profile, error } = await supabase
    .from("users")
    .update(data)
    .eq("id", user.id)
    .select()
    .single()

  if (error) throw error
  return profile
}

export async function saveGoogleRefreshToken(refreshToken: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) throw new Error("Não autenticado")

  const { error } = await supabase
    .from("users")
    .update({ google_refresh_token: refreshToken })
    .eq("id", user.id)

  if (error) throw error
}
