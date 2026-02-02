import { notFound } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  Heart,
  Edit,
  MessageCircle,
  ExternalLink,
} from "lucide-react"
import { getEvent } from "@/lib/actions/events"
import { getRituals } from "@/lib/actions/rituals"
import { formatDate, formatDateTime, formatRelativeDate } from "@/lib/utils"
import type { EventType, EventStatus, RitualType } from "@/types"
import { EventMemoryForm } from "@/components/events/event-memory-form"
import { EventLinkClientDialog } from "@/components/events/event-link-client-dialog"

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

const ritualTypeLabels: Record<RitualType, string> = {
  thank_you: "Agradecimento",
  memory: "Lembrança",
  anniversary: "Aniversário do Evento",
  invitation: "Convite",
}

export default async function EventoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  let event
  try {
    event = await getEvent(id)
  } catch (error) {
    notFound()
  }

  const rituals = await getRituals({ eventId: id })

  const typeInfo = eventTypeLabels[event.event_type as EventType] || eventTypeLabels.other
  const statusInfo = statusLabels[event.status as EventStatus] || statusLabels.upcoming
  const eventDate = new Date(event.start_date)
  const endDate = new Date(event.end_date)

  // Link do WhatsApp do cliente
  const whatsappNumber = event.client?.phone?.replace(/\D/g, "")
  const whatsappLink = whatsappNumber ? `https://wa.me/55${whatsappNumber}` : null

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link href="/eventos">
        <Button variant="ghost" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar para eventos
        </Button>
      </Link>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Event Details - Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 bg-amber-50 rounded-lg flex flex-col items-center justify-center border border-amber-200">
                    <span className="text-3xl font-bold text-amber-700">
                      {eventDate.getDate()}
                    </span>
                    <span className="text-sm text-amber-600 capitalize">
                      {eventDate.toLocaleDateString("pt-BR", { month: "short" })}
                    </span>
                  </div>
                  <div>
                    <CardTitle className="text-2xl">{event.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-sm px-3 py-1 rounded-full ${typeInfo.color}`}>
                        {typeInfo.label}
                      </span>
                      <Badge variant={statusInfo.variant}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {/* Date & Time */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Data e Horário</h3>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span>{formatDate(event.start_date)}</span>
                    <span className="text-gray-400">({formatRelativeDate(event.start_date)})</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>
                      {eventDate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      {" - "}
                      {endDate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900">Local</h3>
                  {event.location ? (
                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                      <span>{event.location}</span>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Local não especificado</p>
                  )}
                </div>

                {/* Guests */}
                {event.guests_count && (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-900">Convidados</h3>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span>{event.guests_count} pessoas</span>
                    </div>
                  </div>
                )}

                {/* Description */}
                {event.description && (
                  <div className="md:col-span-2 space-y-3">
                    <h3 className="font-semibold text-gray-900">Descrição</h3>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">
                      {event.description}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Memory Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500" />
                Memória do Evento
              </CardTitle>
              <CardDescription>
                Registre suas impressões e memórias deste evento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EventMemoryForm eventId={event.id} currentMemory={event.memory} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Client Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-green-600" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent>
              {event.client ? (
                <div className="space-y-4">
                  <Link
                    href={`/clientes/${event.client.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-xl font-bold text-green-700">
                        {event.client.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{event.client.name}</p>
                      <p className="text-sm text-gray-500">
                        {event.client.email || event.client.phone || "Ver perfil"}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-gray-400 ml-auto" />
                  </Link>
                  {whatsappLink && (
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button variant="outline" className="w-full gap-2">
                        <MessageCircle className="h-4 w-4" />
                        Enviar WhatsApp
                      </Button>
                    </a>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-3">
                    Nenhum cliente vinculado a este evento
                  </p>
                  <EventLinkClientDialog eventId={event.id} />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rituals Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Heart className="h-5 w-5 text-rose-500" />
                Rituais
              </CardTitle>
              <CardDescription>
                Ações de relacionamento para este evento
              </CardDescription>
            </CardHeader>
            <CardContent>
              {rituals.length > 0 ? (
                <div className="space-y-3">
                  {rituals.map((ritual) => {
                    const isOverdue = !ritual.completed && new Date(ritual.scheduled_date) < new Date()
                    return (
                      <div
                        key={ritual.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border ${
                          ritual.completed
                            ? "bg-green-50 border-green-200"
                            : isOverdue
                            ? "bg-red-50 border-red-200"
                            : "bg-gray-50"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          ritual.completed
                            ? "bg-green-200"
                            : isOverdue
                            ? "bg-red-200"
                            : "bg-rose-100"
                        }`}>
                          <Heart className={`h-4 w-4 ${
                            ritual.completed
                              ? "text-green-700"
                              : isOverdue
                              ? "text-red-700"
                              : "text-rose-600"
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {ritualTypeLabels[ritual.ritual_type as RitualType]}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatRelativeDate(ritual.scheduled_date)}
                          </p>
                        </div>
                        {ritual.completed && (
                          <Badge variant="success" className="text-xs">
                            Feito
                          </Badge>
                        )}
                        {isOverdue && (
                          <Badge variant="destructive" className="text-xs">
                            Atrasado
                          </Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  Nenhum ritual programado
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
