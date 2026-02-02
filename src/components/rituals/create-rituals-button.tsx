"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { createDefaultRituals } from "@/lib/actions/rituals"

interface CreateRitualsButtonProps {
  eventId: string
  eventDate: string
}

export function CreateRitualsButton({ eventId, eventDate }: CreateRitualsButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleCreate = async () => {
    setLoading(true)
    try {
      await createDefaultRituals(eventId, eventDate)
      router.refresh()
    } catch (error) {
      console.error("Erro ao criar rituais:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCreate}
      disabled={loading}
      className="gap-2"
    >
      <Plus className="h-4 w-4" />
      {loading ? "Criando..." : "Criar Rituais Padrão"}
    </Button>
  )
}
