import { NextResponse } from "next/server"
import { syncGoogleCalendar, getSyncStatus } from "@/lib/actions/sync"

export async function POST() {
  try {
    const result = await syncGoogleCalendar()
    
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Erro ao sincronizar" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const status = await getSyncStatus()
    
    return NextResponse.json(status)
  } catch (error) {
    return NextResponse.json(
      { error: "Erro ao obter status" },
      { status: 500 }
    )
  }
}
