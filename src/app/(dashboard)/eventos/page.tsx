import { Suspense } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { getEvents } from "@/lib/actions/events"
import { formatDate, formatDateTime, formatRelativeDate } from "@/lib/utils"
import type { EventType, EventStatus } from "@/types"

const eventTypeLabels: Record<EventType, { label: string; color: string }> = {
  birthday: { label: "Aniversário", color: "bg-pink-100 text-pink-800" },
  corporate: { label: "Corporativo", color: "bg-blue-100 text-blue-800" },
  wedding: { label: "Casamento", color: "bg-purple-100 text-purple-800" },
  baby_shower: { label: "Chá de Bebê", color: "bg-yellow-100 text-yellow-800" },
  graduation: { label: "Formatura", color: "bg-green-100 text-green-800" },
  reunion: { label: "Confraternização", color: "bg-orange-100 text-orange-800" },
  other: { label: "Outro", color: "bg-gray-100 text-gray-800" },
}

const statusLabels: Record<EventStatus, { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }> = {
  upcoming: { label: "Agendado", variant: "secondary" },
  today: { label: "Hoje", variant: "warning" },
  completed: { label: "Realizado", variant: "success" },
  cancelled: { label: "Cancelado", variant: "destructive" },
}

export default function EventosPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Eventos</h1>
          <p className="text-gray-500 mt-1">
            Visualize e gerencie todos os eventos do seu negócio
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filtrar
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="default" className="cursor-pointer px-4 py-2">
              Todos
            </Badge>
            <Badge variant="outline" className="cursor-pointer px-4 py-2 hover:bg-gray-100">
              Próximos
            </Badge>
            <Badge variant="outline" className="cursor-pointer px-4 py-2 hover:bg-gray-100">
              Hoje
            </Badge>
            <Badge variant="outline" className="cursor-pointer px-4 py-2 hover:bg-gray-100">
              Realizados
            </Badge>
            <Separator orientation="vertical" className="h-6 mx-2" />
            {Object.entries(eventTypeLabels).map(([type, { label }]) => (
              <Badge
                key={type}
                variant="outline"
                className="cursor-pointer px-3 py-2 hover:bg-gray-100"
              >
                {label}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Events List */}
      <Suspense fallback={<EventsListLoading />}>
        <EventsList />
      </Suspense>
    </div>
  )
}

async function EventsList() {
  const events = await getEvents()

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Calendar className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            Nenhum evento encontrado
          </h3>
          <p className="text-gray-500 text-center mb-4">
            Sincronize sua Google Agenda para importar seus eventos.
          </p>
        </CardContent>
      </Card>
    )
  }

  // Agrupar eventos por mês
  const groupedEvents = events.reduce((groups, event) => {
    const date = new Date(event.start_date)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    if (!groups[key]) {
      groups[key] = {
        label: date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }),
        events: [],
      }
    }
    groups[key].events.push(event)
    return groups
  }, {} as Record<string, { label: string; events: typeof events }>)

  return (
    <div className="space-y-8">
      {Object.entries(groupedEvents).map(([key, group]) => (
        <div key={key}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
            {group.label}
          </h2>
          <div className="space-y-3">
            {group.events.map((event) => {
              const typeInfo = eventTypeLabels[event.event_type as EventType] || eventTypeLabels.other
              const statusInfo = statusLabels[event.status as EventStatus] || statusLabels.upcoming
              const eventDate = new Date(event.start_date)

              return (
                <Link key={event.id} href={`/eventos/${event.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Date Box */}
                        <div className="flex-shrink-0 w-16 h-16 bg-amber-50 rounded-lg flex flex-col items-center justify-center border border-amber-200">
                          <span className="text-2xl font-bold text-amber-700">
                            {eventDate.getDate()}
                          </span>
                          <span className="text-xs text-amber-600 uppercase">
                            {eventDate.toLocaleDateString("pt-BR", { weekday: "short" })}
                          </span>
                        </div>

                        {/* Event Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-gray-900 truncate">
                                {event.title}
                              </h3>
                              <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {eventDate.toLocaleTimeString("pt-BR", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                                {event.location && (
                                  <span className="flex items-center gap-1 truncate">
                                    <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                                    <span className="truncate">{event.location}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                            <Badge variant={statusInfo.variant}>
                              {statusInfo.label}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-2 mt-3">
                            <span className={`text-xs px-2 py-1 rounded-full ${typeInfo.color}`}>
                              {typeInfo.label}
                            </span>
                            {event.client && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />
                                {event.client.name}
                              </span>
                            )}
                            {event.guests_count && (
                              <span className="text-xs text-gray-500">
                                {event.guests_count} convidados
                              </span>
                            )}
                            {event.memory && (
                              <Badge variant="success" className="text-xs">
                                Memória registrada
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function EventsListLoading() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <Skeleton className="w-16 h-16 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-2 mt-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
