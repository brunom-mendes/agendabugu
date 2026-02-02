import type { ParsedIcsEvent } from "./parser"

export interface ExtractedClient {
  name: string
  phone: string | null
  guestsCount: number | null
}

/**
 * Extrai nome e telefone da DESCRIPTION (formato: NOME: ... \n TEL: ...).
 */
function extractFromDescription(description: string): Partial<ExtractedClient> {
  const result: Partial<ExtractedClient> = {}
  const lines = description.split(/\n/).map((l) => l.trim())

  for (const line of lines) {
    if (line.toUpperCase().startsWith("NOME:") || line.toUpperCase().startsWith("OME:")) {
      result.name = line.replace(/^NOME:\s*/i, "").replace(/^OME:\s*/i, "").trim()
    } else if (line.toUpperCase().startsWith("TEL:")) {
      const tel = line.replace(/^TEL:\s*/i, "").replace(/\D/g, "").trim()
      result.phone = tel.length >= 10 ? tel : null
    } else if (/QUANTIDADE DE PESSOAS?:\s*\d+/i.test(line)) {
      const match = line.match(/(\d+)\s*(pessoas?|lugares?)?/i)
      if (match) result.guestsCount = parseInt(match[1], 10)
    }
  }

  return result
}

/**
 * Tenta extrair nome do SUMMARY (ex: "Gisele - 4 pessoas", "Anna 15 lugares", "Sheila 9 9653 1461").
 */
function extractNameFromSummary(summary: string): string | null {
  const clean = summary
    .replace(/\d+\s*(pessoas?|lugares?|pessoas).*$/i, "")
    .replace(/\d+\s*\d+\s*\d+.*$/, "") // números de telefone no final
    .replace(/\s*\d+\s*$/, "")
    .trim()
  if (clean.length >= 2) return clean
  return null
}

/**
 * Tenta extrair telefone do SUMMARY quando está no formato "Nome 9 9999 9999".
 */
function extractPhoneFromSummary(summary: string): string | null {
  const match = summary.match(/(\d{2})\s*(\d{4,5})\s*[-]?\s*(\d{4})/)
  if (match) return match.slice(1).join("").replace(/\D/g, "")
  const digits = summary.replace(/\D/g, "")
  if (digits.length >= 10 && digits.length <= 11) return digits
  return null
}

/**
 * Extrai número de convidados do SUMMARY (ex: "4 pessoas", "15 lugares").
 */
function extractGuestsFromSummary(summary: string): number | null {
  const match = summary.match(/(\d+)\s*(pessoas?|lugares?)/i)
  return match ? parseInt(match[1], 10) : null
}

/**
 * Dado um evento parseado do ICS, retorna nome do cliente, telefone e quantidade de pessoas.
 */
export function extractClientFromEvent(event: ParsedIcsEvent): ExtractedClient {
  const fromDesc = extractFromDescription(event.description)
  const name =
    fromDesc.name ||
    extractNameFromSummary(event.summary) ||
    event.summary.slice(0, 100).trim() ||
    "Cliente sem nome"
  const phone = fromDesc.phone ?? extractPhoneFromSummary(event.summary)
  const guestsCount = fromDesc.guestsCount ?? extractGuestsFromSummary(event.summary)

  return {
    name: name.trim(),
    phone: phone || null,
    guestsCount: guestsCount ?? null,
  }
}
