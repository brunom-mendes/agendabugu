/**
 * Parser de arquivos ICS (iCalendar) para extrair eventos.
 * Suporta formato Google Calendar com DESCRIPTION multi-linha.
 */

export interface ParsedIcsEvent {
  uid: string
  summary: string
  description: string
  startDate: string
  endDate: string
  raw: Record<string, string>
}

/**
 * Remove continuações de linha do ICS (linhas que começam com espaço).
 */
function unfoldLines(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "")
}

/**
 * Converte data ICS (YYYYMMDDTHHMMSSZ) para ISO.
 */
function parseIcsDate(value: string): string {
  const clean = value.replace(/^TZID=[^:]+:/, "").trim()
  const match = clean.match(/^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?(\d{2})?Z?$/)
  if (!match) return new Date().toISOString()

  const [, year, month, day, hour = "00", min = "00", sec = "00"] = match
  const date = new Date(Date.UTC(
    parseInt(year!, 10),
    parseInt(month!, 10) - 1,
    parseInt(day!, 10),
    parseInt(hour!, 10),
    parseInt(min!, 10),
    parseInt(sec!, 10)
  ))
  return date.toISOString()
}

const VEVENT_KEYS = new Set([
  "UID", "SUMMARY", "DESCRIPTION", "DTSTART", "DTEND", "CREATED",
  "LAST-MODIFIED", "SEQUENCE", "STATUS", "TRANSP", "LOCATION",
  "RRULE", "EXDATE", "ACTION", "TRIGGER",
])

/**
 * Extrai pares KEY:VALUE de um bloco VEVENT.
 * Apenas propriedades conhecidas do VEVENT iniciam nova chave; resto é continuação do valor anterior.
 */
function parseEventBlock(block: string): ParsedIcsEvent | null {
  const raw: Record<string, string> = {}
  const lines = block.split(/\n/)
  let currentKey = ""
  let currentValue = ""

  for (const line of lines) {
    const colonIndex = line.indexOf(":")
    if (colonIndex === -1) continue

    const keyPart = line.slice(0, colonIndex)
    const key = keyPart.split(";")[0].trim()
    const value = line.slice(colonIndex + 1).trim()

    if (VEVENT_KEYS.has(key)) {
      if (currentKey) raw[currentKey] = currentValue.trim()
      currentKey = key
      currentValue = value
    } else {
      currentValue += "\n" + line.trim()
    }
  }
  if (currentKey) raw[currentKey] = currentValue.trim()

  const summary = (raw["SUMMARY"] || "").replace(/\\n/g, " ").replace(/\\,/g, ",").trim()
  const description = (raw["DESCRIPTION"] || "").replace(/\\n/g, "\n").replace(/\\,/g, ",").trim()
  const uid = (raw["UID"] || "").trim()
  const dtstart = (raw["DTSTART"] || "").trim() || (raw["DTSTART;TZID=America/Sao_Paulo"] || "").trim()
  const dtend = (raw["DTEND"] || "").trim() || (raw["DTEND;TZID=America/Sao_Paulo"] || "").trim()

  if (!uid || !summary) return null

  return {
    uid,
    summary,
    description,
    startDate: parseIcsDate(dtstart),
    endDate: parseIcsDate(dtend),
    raw,
  }
}

/**
 * Parse completo de um conteúdo ICS; retorna array de eventos.
 */
export function parseIcs(icsContent: string): ParsedIcsEvent[] {
  const unfolded = unfoldLines(icsContent)
  const parts = unfolded.split(/BEGIN:VEVENT/i)
  const events: ParsedIcsEvent[] = []

  for (let i = 1; i < parts.length; i++) {
    const block = parts[i]
    const endIdx = block.indexOf("END:VEVENT")
    const eventBlock = endIdx >= 0 ? block.slice(0, endIdx) : block
    const parsed = parseEventBlock(eventBlock)
    if (parsed && parsed.uid && !eventBlock.includes("BEGIN:VALARM")) {
      events.push(parsed)
    }
  }

  return events
}
