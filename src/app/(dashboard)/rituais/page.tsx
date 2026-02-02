import { Suspense } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import {
  Heart,
  Calendar,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageCircle,
  Filter,
} from "lucide-react"
import { getRituals, getPendingRituals, getOverdueRituals, getRitualStats } from "@/lib/actions/rituals"
import { formatDate, formatRelativeDate } from "@/lib/utils"
import type { RitualType } from "@/types"
import { CompleteRitualButton } from "@/components/rituals/complete-ritual-button"

const ritualTypeLabels: Record<RitualType, { label: string; description: string; icon: string }> = {
  thank_you: {
    label: "Agradecimento",
    description: "Agradecer pela confiança no dia seguinte ao evento",
    icon: "🙏",
  },
  memory: {
    label: "Lembrança",
    description: "Relembrar o evento após 30 dias",
    icon: "💭",
  },
  anniversary: {
    label: "Aniversário do Evento",
    description: "Celebrar 1 ano do evento",
    icon: "🎂",
  },
  invitation: {
    label: "Convite",
    description: "Convidar para novo evento ou promoção",
    icon: "✉️",
  },
}

export default function RituaisPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rituais de Relacionamento</h1>
          <p className="text-gray-500 mt-1">
            Ações de pós-evento para manter o relacionamento com seus clientes
          </p>
        </div>
      </div>

      {/* Stats */}
      <Suspense fallback={<StatsLoading />}>
        <RitualStats />
      </Suspense>

      {/* Ritual Types Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Tipos de Rituais</CardTitle>
          <CardDescription>
            Entenda cada tipo de ação de relacionamento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Object.entries(ritualTypeLabels).map(([type, info]) => (
              <div
                key={type}
                className="p-4 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="text-2xl mb-2">{info.icon}</div>
                <h3 className="font-semibold text-gray-900">{info.label}</h3>
                <p className="text-sm text-gray-500 mt-1">{info.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Overdue Rituals */}
        <Card className="lg:col-span-2">
          <CardHeader className="border-b bg-red-50">
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertCircle className="h-5 w-5" />
              Rituais Atrasados
            </CardTitle>
            <CardDescription className="text-red-600">
              Ações que já passaram da data programada
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Suspense fallback={<RitualsLoading />}>
              <OverdueRitualsList />
            </Suspense>
          </CardContent>
        </Card>

        {/* Pending Rituals */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600" />
              Próximos Rituais
            </CardTitle>
            <CardDescription>
              Ações programadas para os próximos dias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<RitualsLoading />}>
              <PendingRitualsList />
            </Suspense>
          </CardContent>
        </Card>

        {/* Completed Rituals */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              Rituais Concluídos
            </CardTitle>
            <CardDescription>
              Ações de relacionamento já realizadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<RitualsLoading />}>
              <CompletedRitualsList />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

async function RitualStats() {
  const stats = await getRitualStats()

  const items = [
    {
      label: "Pendentes",
      value: stats.pending,
      color: "text-amber-600 bg-amber-100",
      icon: Clock,
    },
    {
      label: "Atrasados",
      value: stats.overdue,
      color: "text-red-600 bg-red-100",
      icon: AlertCircle,
    },
    {
      label: "Esta Semana",
      value: stats.upcoming,
      color: "text-blue-600 bg-blue-100",
      icon: Calendar,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${item.color}`}>
                <item.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-sm font-medium text-gray-600">{item.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

async function OverdueRitualsList() {
  const rituals = await getOverdueRituals()

  if (rituals.length === 0) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
        <p className="text-green-700 font-medium">Nenhum ritual atrasado!</p>
        <p className="text-gray-500 text-sm">Você está em dia com seus relacionamentos.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {rituals.map((ritual) => (
        <RitualCard key={ritual.id} ritual={ritual} isOverdue />
      ))}
    </div>
  )
}

async function PendingRitualsList() {
  const rituals = await getPendingRituals(20)
  const nonOverdue = rituals.filter(
    (r) => new Date(r.scheduled_date) >= new Date()
  )

  if (nonOverdue.length === 0) {
    return (
      <div className="text-center py-8">
        <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Nenhum ritual programado para os próximos dias.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {nonOverdue.map((ritual) => (
        <RitualCard key={ritual.id} ritual={ritual} />
      ))}
    </div>
  )
}

async function CompletedRitualsList() {
  const rituals = await getRituals({ completed: true })
  const recent = rituals.slice(0, 10)

  if (recent.length === 0) {
    return (
      <div className="text-center py-8">
        <Heart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Nenhum ritual concluído ainda.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {recent.map((ritual) => (
        <RitualCard key={ritual.id} ritual={ritual} completed />
      ))}
    </div>
  )
}

function RitualCard({
  ritual,
  isOverdue = false,
  completed = false,
}: {
  ritual: any
  isOverdue?: boolean
  completed?: boolean
}) {
  const typeInfo = ritualTypeLabels[ritual.ritual_type as RitualType] || ritualTypeLabels.thank_you
  const client = ritual.event?.client
  const whatsappNumber = client?.phone?.replace(/\D/g, "")
  const whatsappLink = whatsappNumber
    ? `https://wa.me/55${whatsappNumber}?text=${encodeURIComponent(ritual.message_template || "")}`
    : null

  return (
    <div
      className={`flex items-start gap-4 p-4 rounded-lg border ${
        completed
          ? "bg-green-50 border-green-200"
          : isOverdue
          ? "bg-red-50 border-red-200"
          : "bg-white"
      }`}
    >
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl flex-shrink-0 ${
          completed
            ? "bg-green-200"
            : isOverdue
            ? "bg-red-200"
            : "bg-rose-100"
        }`}
      >
        {typeInfo.icon}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-gray-900">{typeInfo.label}</h3>
            <p className="text-sm text-gray-600">
              {ritual.event?.title}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className={`text-sm font-medium ${
              isOverdue ? "text-red-600" : completed ? "text-green-600" : "text-gray-500"
            }`}>
              {formatRelativeDate(ritual.scheduled_date)}
            </p>
            <p className="text-xs text-gray-400">
              {formatDate(ritual.scheduled_date)}
            </p>
          </div>
        </div>

        {client && (
          <div className="flex items-center gap-2 mt-2">
            <User className="h-4 w-4 text-gray-400" />
            <Link
              href={`/clientes/${client.id}`}
              className="text-sm text-blue-600 hover:underline"
            >
              {client.name}
            </Link>
          </div>
        )}

        {ritual.message_template && (
          <p className="text-sm text-gray-500 mt-2 line-clamp-2 italic">
            &ldquo;{ritual.message_template}&rdquo;
          </p>
        )}

        {!completed && (
          <div className="flex items-center gap-2 mt-3">
            {whatsappLink && (
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Enviar WhatsApp
                </Button>
              </a>
            )}
            <CompleteRitualButton ritualId={ritual.id} />
          </div>
        )}

        {completed && ritual.completed_at && (
          <p className="text-xs text-green-600 mt-2">
            Concluído em {formatDate(ritual.completed_at)}
          </p>
        )}
      </div>
    </div>
  )
}

function StatsLoading() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-12" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function RitualsLoading() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-start gap-4 p-4 rounded-lg border">
          <Skeleton className="h-12 w-12 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}
