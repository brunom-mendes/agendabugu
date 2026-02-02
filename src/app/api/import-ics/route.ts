import { NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { importFromIcs } from "@/lib/actions/import-ics"

/**
 * POST: Importa agenda a partir do arquivo gmail.ics na raiz do projeto.
 * Requer usuário autenticado (cookie de sessão).
 */
export async function POST() {
  try {
    const filePath = join(process.cwd(), "gmail.ics")
    const content = await readFile(filePath, "utf-8")
    const result = await importFromIcs(content)
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao importar"
    return NextResponse.json(
      { success: false, errors: [message], eventsCreated: 0, eventsSkipped: 0, clientsCreated: 0, clientsMatched: 0 },
      { status: 500 }
    )
  }
}
