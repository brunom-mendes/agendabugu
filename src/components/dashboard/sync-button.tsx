"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

export function SyncButton() {
  const [syncing, setSyncing] = useState(false)
  const [result, setResult] = useState<{
    success?: boolean
    message?: string
  } | null>(null)

  const handleSync = async () => {
    setSyncing(true)
    setResult(null)

    try {
      const response = await fetch("/api/sync", {
        method: "POST",
      })
      const data = await response.json()

      if (data.success) {
        setResult({
          success: true,
          message: `Sincronizado! ${data.eventsCreated} eventos criados, ${data.eventsUpdated} atualizados.`,
        })
      } else {
        setResult({
          success: false,
          message: data.errors?.[0] || "Erro ao sincronizar",
        })
      }
    } catch (error) {
      setResult({
        success: false,
        message: "Erro ao conectar com o servidor",
      })
    } finally {
      setSyncing(false)
      // Limpar mensagem após 5 segundos
      setTimeout(() => setResult(null), 5000)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {result && (
        <span
          className={cn(
            "text-xs",
            result.success ? "text-green-600" : "text-red-600"
          )}
        >
          {result.message}
        </span>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={handleSync}
        disabled={syncing}
        className="gap-2"
      >
        <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
        <span className="hidden sm:inline">
          {syncing ? "Sincronizando..." : "Sincronizar"}
        </span>
      </Button>
    </div>
  )
}
