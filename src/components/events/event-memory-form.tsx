"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { addEventMemory } from "@/lib/actions/events"
import { Save, Edit } from "lucide-react"

interface EventMemoryFormProps {
  eventId: string
  currentMemory: string | null
}

export function EventMemoryForm({ eventId, currentMemory }: EventMemoryFormProps) {
  const [editing, setEditing] = useState(!currentMemory)
  const [memory, setMemory] = useState(currentMemory || "")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await addEventMemory(eventId, memory)
      setEditing(false)
      router.refresh()
    } catch (error) {
      console.error("Erro ao salvar memória:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!editing && currentMemory) {
    return (
      <div className="space-y-4">
        <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
          <p className="text-gray-700 whitespace-pre-wrap">{currentMemory}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setEditing(true)}
          className="gap-2"
        >
          <Edit className="h-4 w-4" />
          Editar Memória
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        value={memory}
        onChange={(e) => setMemory(e.target.value)}
        placeholder="Como foi o evento? O que você observou? Quais detalhes são importantes lembrar para manter o relacionamento com este cliente?"
        rows={5}
        className="resize-none"
      />
      <div className="flex gap-2">
        {currentMemory && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setMemory(currentMemory)
              setEditing(false)
            }}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={loading} className="gap-2">
          <Save className="h-4 w-4" />
          {loading ? "Salvando..." : "Salvar Memória"}
        </Button>
      </div>
    </form>
  )
}
