"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FileUp, Loader2, CheckCircle, AlertCircle } from "lucide-react"

export function ImportAgendaButton() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    success?: boolean
    eventsCreated?: number
    eventsSkipped?: number
    clientsCreated?: number
    clientsMatched?: number
    errors?: string[]
  } | null>(null)
  const router = useRouter()

  const handleImport = async () => {
    setLoading(true)
    setResult(null)

    try {
      const res = await fetch("/api/import-ics", { method: "POST" })
      const data = await res.json()

      if (!res.ok) {
        setResult({
          success: false,
          errors: data.errors || [data.message || "Erro ao importar"],
        })
        return
      }

      setResult({
        success: data.success,
        eventsCreated: data.eventsCreated,
        eventsSkipped: data.eventsSkipped,
        clientsCreated: data.clientsCreated,
        clientsMatched: data.clientsMatched,
        errors: data.errors,
      })
      router.refresh()
    } catch (error) {
      setResult({
        success: false,
        errors: ["Falha ao conectar com o servidor"],
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <Button
        onClick={handleImport}
        disabled={loading}
        className="gap-2"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileUp className="h-4 w-4" />
        )}
        {loading ? "Importando..." : "Importar gmail.ics"}
      </Button>

      {result && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            result.success
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {result.success ? (
            <>
              <div className="flex items-center gap-2 font-medium mb-1">
                <CheckCircle className="h-4 w-4" />
                Importação concluída
              </div>
              <ul className="list-disc list-inside space-y-0.5">
                <li>{result.eventsCreated ?? 0} eventos criados</li>
                <li>{result.eventsSkipped ?? 0} eventos já existentes (ignorados)</li>
                <li>{result.clientsCreated ?? 0} clientes novos</li>
                <li>{result.clientsMatched ?? 0} eventos vinculados a clientes existentes</li>
              </ul>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 font-medium mb-1">
                <AlertCircle className="h-4 w-4" />
                Erro na importação
              </div>
              <ul className="list-disc list-inside">
                {(result.errors || []).slice(0, 5).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
                {(result.errors?.length ?? 0) > 5 && (
                  <li>… e mais {(result.errors?.length ?? 0) - 5} erros</li>
                )}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}
