"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"
import { completeRitual } from "@/lib/actions/rituals"

interface CompleteRitualButtonProps {
  ritualId: string
}

export function CompleteRitualButton({ ritualId }: CompleteRitualButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleComplete = async () => {
    setLoading(true)
    try {
      await completeRitual(ritualId)
      router.refresh()
    } catch (error) {
      console.error("Erro ao completar ritual:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="default"
      size="sm"
      onClick={handleComplete}
      disabled={loading}
      className="gap-2"
    >
      <CheckCircle className="h-4 w-4" />
      {loading ? "Marcando..." : "Marcar como feito"}
    </Button>
  )
}
