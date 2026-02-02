import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  if (code) {
    const supabase = await createClient()
    
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && data.session) {
      // Salvar o refresh token do Google para uso posterior com a Calendar API
      const providerToken = data.session.provider_token
      const providerRefreshToken = data.session.provider_refresh_token
      
      if (providerRefreshToken) {
        await supabase
          .from("users")
          .update({ google_refresh_token: providerRefreshToken })
          .eq("id", data.session.user.id)
      }
      
      const forwardedHost = request.headers.get("x-forwarded-host")
      const isLocalEnv = process.env.NODE_ENV === "development"
      
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // Erro na autenticação
  return NextResponse.redirect(`${origin}/login?error=auth_callback_error`)
}
