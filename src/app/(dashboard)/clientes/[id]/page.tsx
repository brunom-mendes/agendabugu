import { notFound } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Edit,
  MessageCircle,
  Heart,
  Clock,
} from "lucide-react"
import { getClientWithEvents } from "@/lib/actions/clients"
import { formatDate, formatDateTime, formatRelativeDate } from "@/lib/utils"
import type { RelationshipStage, EventType, EventStatus } from "@/types"
import { ClientEditDialog } from "@/components/clients/client-edit-dialog"

const stageLabels: Record<RelationshipStage, { label: string; variant: "default" | "secondary" | "success" | "warning" | "info" }> = {
  new: { label: "Novo", variant: "info" },
  active: { label: "Ativo", variant: "success" },
  nurturing: { label: "Nutrição", variant: "warning" },
  dormant: { label: "Dormindo", variant: "secondary" },
  vip: { label: "VIP", variant: "default" },
}

const eventTypeLabels: Record<EventType, string> = {
  birthday: "Aniversário",
  corporate: "Corporativo",
  wedding: "Casamento",
  baby_shower: "Chá de Bebê",
  graduation: "Formatura",
  reunion: "Confraternização",
  other: "Outro",
}

const statusLabels: Record<EventStatus, { label: string; color: string }> = {
  upcoming: { label: "Agendado", color: "bg-blue-100 text-blue-800" },
  today: { label: "Hoje", color: "bg-amber-100 text-amber-800" },
  completed: { label: "Realizado", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800" },
}

export default async function ClienteDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  let client
  try {
    client = await getClientWithEvents(id)
  } catch (error) {
    notFound()
  }

  const stage = stageLabels[client.relationship_stage as RelationshipStage] || stageLabels.new

  // Gerar link do WhatsApp
  const whatsappNumber = client.phone?.replace(/\D/g, "")
  const whatsappLink = whatsappNumber
    ? `https://wa.me/55${whatsappNumber}`
    : null

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link href="/clientes">
        <Button variant="ghost" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar para clientes
        </Button>
      </Link>

      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-3xl font-bold text-green-700">
                  {client.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <CardTitle className="text-2xl">{client.name}</CardTitle>
                <Badge variant={stage.variant} className="mt-2">
                  {stage.label}
                </Badge>
                <p className="text-sm text-gray-500 mt-1">
                  Cliente desde {formatDate(client.created_at)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {whatsappLink && (
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="gap-2">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </Button>
                </a>
              )}
              <ClientEditDialog client={client} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            {/* Contact Info */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Contato</h3>
              {client.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <a href={`mailto:${client.email}`} className="text-blue-600 hover:underline">
                    {client.email}
                  </a>
                </div>
              )}
              {client.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span>{client.phone}</span>
                </div>
              )}
              {!client.email && !client.phone && (
                <p className="text-sm text-gray-500">Nenhum contato cadastrado</p>
              )}
            </div>

            {/* Stats */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Estatísticas</h3>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>{client.total_events} evento{client.total_events !== 1 ? "s" : ""} realizados</span>
              </div>
              {client.first_event_date && (
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>Primeiro evento: {formatDate(client.first_event_date)}</span>
                </div>
              )}
              {client.last_event_date && (
                <div className="flex items-center gap-2 text-sm">
                  <Heart className="h-4 w-4 text-gray-400" />
                  <span>Último evento: {formatDate(client.last_event_date)}</span>
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Observações</h3>
              {client.notes ? (
                <p className="text-sm text-gray-600">{client.notes}</p>
              ) : (
                <p className="text-sm text-gray-500 italic">Nenhuma observação</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Events History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-amber-600" />
            Histórico de Eventos
          </CardTitle>
          <CardDescription>
            Todos os eventos realizados com este cliente
          </CardDescription>
        </CardHeader>
        <CardContent>
          {client.events && client.events.length > 0 ? (
            <div className="space-y-4">
              {client.events.map((event: any) => {
                const status = statusLabels[event.status as EventStatus] || statusLabels.upcoming
                return (
                  <Link
                    key={event.id}
                    href={`/eventos/${event.id}`}
                    className="flex items-center gap-4 p-4 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Calendar className="h-6 w-6 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{event.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {eventTypeLabels[event.event_type as EventType]}
                        </Badge>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {formatDate(event.start_date)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatRelativeDate(event.start_date)}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Nenhum evento vinculado a este cliente</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
