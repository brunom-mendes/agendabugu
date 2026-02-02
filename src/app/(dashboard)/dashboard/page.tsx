import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Calendar, Users, Heart, TrendingUp, ArrowRight, Clock } from "lucide-react"
import Link from "next/link"
import { getUpcomingEvents, getRecentEvents, getEventStats } from "@/lib/actions/events"
import { getClients } from "@/lib/actions/clients"
import { getPendingRituals, getRitualStats } from "@/lib/actions/rituals"
import { formatRelativeDate, formatDateTime } from "@/lib/utils"
import type { EventType, RitualType } from "@/types"

const eventTypeLabels: Record<EventType, string> = {
  birthday: "Aniversário",
  corporate: "Corporativo",
  wedding: "Casamento",
  baby_shower: "Chá de Bebê",
  graduation: "Formatura",
  reunion: "Confraternização",
  other: "Outro",
}

const ritualTypeLabels: Record<RitualType, string> = {
  thank_you: "Agradecimento",
  memory: "Lembrança",
  anniversary: "Aniversário",
  invitation: "Convite",
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mapa de Relacionamento</h1>
        <p className="text-gray-500 mt-1">
          Visão geral dos seus eventos e relacionamentos
        </p>
      </div>

      {/* Stats Grid */}
      <Suspense fallback={<StatsLoading />}>
        <StatsCards />
      </Suspense>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Próximos Eventos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-amber-600" />
                Próximos Eventos
              </CardTitle>
              <CardDescription>Eventos agendados para os próximos dias</CardDescription>
            </div>
            <Link href="/eventos">
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<EventsLoading />}>
              <UpcomingEventsList />
            </Suspense>
          </CardContent>
        </Card>

        {/* Rituais Pendentes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500" />
                Rituais Pendentes
              </CardTitle>
              <CardDescription>Ações de relacionamento para fazer</CardDescription>
            </div>
            <Link href="/rituais">
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<RitualsLoading />}>
              <PendingRitualsList />
            </Suspense>
          </CardContent>
        </Card>

        {/* Eventos Recentes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-500" />
                Eventos Recentes
              </CardTitle>
              <CardDescription>Eventos realizados recentemente</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<EventsLoading />}>
              <RecentEventsList />
            </Suspense>
          </CardContent>
        </Card>

        {/* Clientes Ativos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600" />
                Clientes Recentes
              </CardTitle>
              <CardDescription>Últimos clientes adicionados</CardDescription>
            </div>
            <Link href="/clientes">
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<ClientsLoading />}>
              <RecentClientsList />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

async function StatsCards() {
  const [eventStats, ritualStats, clients] = await Promise.all([
    getEventStats(),
    getRitualStats(),
    getClients(),
  ])

  const stats = [
    {
      name: "Próximos Eventos",
      value: eventStats.upcoming,
      description: "nos próximos 30 dias",
      icon: Calendar,
      color: "text-amber-600 bg-amber-100",
    },
    {
      name: "Clientes",
      value: clients.length,
      description: "no seu mapa",
      icon: Users,
      color: "text-green-600 bg-green-100",
    },
    {
      name: "Rituais Pendentes",
      value: ritualStats.pending,
      description: ritualStats.overdue > 0 ? `${ritualStats.overdue} atrasados` : "em dia",
      icon: Heart,
      color: "text-rose-600 bg-rose-100",
    },
    {
      name: "Eventos Realizados",
      value: eventStats.recent,
      description: "últimos 30 dias",
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-100",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.name}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm font-medium text-gray-900">{stat.name}</p>
                <p className="text-xs text-gray-500">{stat.description}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

async function UpcomingEventsList() {
  const events = await getUpcomingEvents(5)

  if (events.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        Nenhum evento agendado. Sincronize sua agenda para começar!
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <Link
          key={event.id}
          href={`/eventos/${event.id}`}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Calendar className="h-6 w-6 text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{event.title}</p>
            <p className="text-sm text-gray-500">{event.client?.name || "Sem cliente vinculado"}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-amber-600">
              {formatRelativeDate(event.start_date)}
            </p>
            <Badge variant="secondary" className="text-xs">
              {eventTypeLabels[event.event_type as EventType]}
            </Badge>
          </div>
        </Link>
      ))}
    </div>
  )
}

async function RecentEventsList() {
  const events = await getRecentEvents(5)

  if (events.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        Nenhum evento realizado ainda.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <Link
          key={event.id}
          href={`/eventos/${event.id}`}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Clock className="h-6 w-6 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{event.title}</p>
            <p className="text-sm text-gray-500">{event.client?.name || "Sem cliente"}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">
              {formatRelativeDate(event.start_date)}
            </p>
            {event.memory && (
              <Badge variant="success" className="text-xs">
                Memória registrada
              </Badge>
            )}
          </div>
        </Link>
      ))}
    </div>
  )
}

async function PendingRitualsList() {
  const rituals = await getPendingRituals(5)

  if (rituals.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        Nenhum ritual pendente. Você está em dia!
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {rituals.map((ritual) => {
        const isOverdue = new Date(ritual.scheduled_date) < new Date()
        return (
          <Link
            key={ritual.id}
            href={`/rituais`}
            className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${isOverdue ? "bg-red-100" : "bg-rose-100"}`}>
              <Heart className={`h-6 w-6 ${isOverdue ? "text-red-600" : "text-rose-500"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">
                {ritualTypeLabels[ritual.ritual_type as RitualType]}
              </p>
              <p className="text-sm text-gray-500">
                {ritual.event?.client?.name || ritual.event?.title}
              </p>
            </div>
            <div className="text-right">
              <p className={`text-sm font-medium ${isOverdue ? "text-red-600" : "text-gray-500"}`}>
                {formatRelativeDate(ritual.scheduled_date)}
              </p>
              {isOverdue && (
                <Badge variant="destructive" className="text-xs">
                  Atrasado
                </Badge>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}

async function RecentClientsList() {
  const clients = await getClients()
  const recentClients = clients.slice(0, 5)

  if (recentClients.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        Nenhum cliente cadastrado ainda.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {recentClients.map((client) => (
        <Link
          key={client.id}
          href={`/clientes/${client.id}`}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-lg font-bold text-green-700">
              {client.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{client.name}</p>
            <p className="text-sm text-gray-500">{client.email || client.phone || "Sem contato"}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-green-600">
              {client.total_events} evento{client.total_events !== 1 ? "s" : ""}
            </p>
            <Badge variant="outline" className="text-xs capitalize">
              {client.relationship_stage === "new" ? "Novo" :
               client.relationship_stage === "active" ? "Ativo" :
               client.relationship_stage === "nurturing" ? "Nutrição" :
               client.relationship_stage === "dormant" ? "Dormindo" :
               client.relationship_stage === "vip" ? "VIP" : client.relationship_stage}
            </Badge>
          </div>
        </Link>
      ))}
    </div>
  )
}

function StatsLoading() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function EventsLoading() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 p-3">
          <Skeleton className="h-12 w-12 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

function RitualsLoading() {
  return <EventsLoading />
}

function ClientsLoading() {
  return <EventsLoading />
}
