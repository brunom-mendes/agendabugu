import { Suspense } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Users, Plus, Search, Phone, Mail, Calendar } from "lucide-react"
import { getClients } from "@/lib/actions/clients"
import { formatDate } from "@/lib/utils"
import type { RelationshipStage } from "@/types"
import { ClientFormDialog } from "@/components/clients/client-form-dialog"

const stageLabels: Record<RelationshipStage, { label: string; variant: "default" | "secondary" | "success" | "warning" | "info" }> = {
  new: { label: "Novo", variant: "info" },
  active: { label: "Ativo", variant: "success" },
  nurturing: { label: "Nutrição", variant: "warning" },
  dormant: { label: "Dormindo", variant: "secondary" },
  vip: { label: "VIP", variant: "default" },
}

export default function ClientesPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-500 mt-1">
            Gerencie seus clientes e acompanhe o relacionamento
          </p>
        </div>
        <ClientFormDialog />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Buscar por nome, email ou telefone..."
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {Object.entries(stageLabels).map(([stage, { label }]) => (
                <Badge
                  key={stage}
                  variant="outline"
                  className="cursor-pointer hover:bg-gray-100"
                >
                  {label}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clients List */}
      <Suspense fallback={<ClientsListLoading />}>
        <ClientsList />
      </Suspense>
    </div>
  )
}

async function ClientsList() {
  const clients = await getClients()

  if (clients.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Users className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            Nenhum cliente cadastrado
          </h3>
          <p className="text-gray-500 text-center mb-4">
            Adicione seu primeiro cliente ou sincronize sua agenda para importar automaticamente.
          </p>
          <ClientFormDialog />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {clients.map((client) => {
        const stage = stageLabels[client.relationship_stage as RelationshipStage] || stageLabels.new
        return (
          <Link key={client.id} href={`/clientes/${client.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-xl font-bold text-green-700">
                        {client.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <CardTitle className="text-lg">{client.name}</CardTitle>
                      <Badge variant={stage.variant} className="mt-1">
                        {stage.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {client.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{client.phone}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <span>{client.total_events} evento{client.total_events !== 1 ? "s" : ""}</span>
                  </div>
                  {client.last_event_date && (
                    <span className="text-xs text-gray-400">
                      Último: {formatDate(client.last_event_date)}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        )
      })}
    </div>
  )
}

function ClientsListLoading() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Card key={i}>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
