import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Settings,
  Calendar,
  RefreshCw,
  User,
  Bell,
  Shield,
  ExternalLink,
  FileUp,
} from "lucide-react"
import { getSyncStatus } from "@/lib/actions/sync"
import { getUserProfile } from "@/lib/actions/auth"
import { formatDateTime } from "@/lib/utils"
import { SyncButton } from "@/components/dashboard/sync-button"
import { ImportAgendaButton } from "@/components/dashboard/import-agenda-button"

export default async function ConfiguracoesPage() {
  const [profile, syncStatus] = await Promise.all([
    getUserProfile(),
    getSyncStatus(),
  ])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 mt-1">
          Gerencie sua conta e integrações
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-gray-600" />
              Perfil
            </CardTitle>
            <CardDescription>
              Informações da sua conta
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt={profile.name || "Avatar"}
                    className="w-16 h-16 rounded-full"
                  />
                ) : (
                  <span className="text-2xl font-bold text-amber-700">
                    {profile?.name?.charAt(0) || profile?.email?.charAt(0) || "U"}
                  </span>
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{profile?.name || "Usuário"}</p>
                <p className="text-sm text-gray-500">{profile?.email}</p>
              </div>
            </div>
            <Separator />
            <div className="text-sm text-gray-500">
              <p>Conta criada em: {profile?.created_at ? formatDateTime(profile.created_at) : "N/A"}</p>
            </div>
          </CardContent>
        </Card>

        {/* Google Calendar Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Google Agenda
            </CardTitle>
            <CardDescription>
              Integração com sua agenda do Google
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status da conexão</span>
              {syncStatus?.hasGoogleConnection ? (
                <Badge variant="success">Conectado</Badge>
              ) : (
                <Badge variant="destructive">Desconectado</Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Eventos sincronizados</span>
              <span className="text-sm text-gray-600">{syncStatus?.totalSyncedEvents || 0}</span>
            </div>
            {syncStatus?.lastSync && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Última sincronização</span>
                <span className="text-sm text-gray-600">
                  {formatDateTime(syncStatus.lastSync)}
                </span>
              </div>
            )}
            <Separator />
            <div className="flex justify-end">
              <SyncButton />
            </div>
          </CardContent>
        </Card>

        {/* Importar agenda inicial (gmail.ics) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="h-5 w-5 text-amber-600" />
              Importar agenda inicial
            </CardTitle>
            <CardDescription>
              Use o arquivo <code className="bg-gray-100 px-1 rounded">gmail.ics</code> na raiz do projeto para popular eventos e clientes. Cada evento vira um registro e a DESCRIPTION é usada para extrair nome e telefone do cliente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImportAgendaButton />
          </CardContent>
        </Card>

        {/* Instructions Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-gray-600" />
              Configuração Inicial
            </CardTitle>
            <CardDescription>
              Passos para configurar o sistema pela primeira vez
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <span className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">1</span>
                  Configurar Supabase
                </h3>
                <p className="text-sm text-gray-600">
                  Crie um projeto no Supabase, habilite autenticação com Google e execute o SQL de migração.
                </p>
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                >
                  Acessar Supabase
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <span className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">2</span>
                  Configurar Google Cloud
                </h3>
                <p className="text-sm text-gray-600">
                  Crie um projeto no Google Cloud Console, habilite a Calendar API e configure o OAuth.
                </p>
                <a
                  href="https://console.cloud.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                >
                  Acessar Google Cloud
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <span className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">3</span>
                  Variáveis de Ambiente
                </h3>
                <p className="text-sm text-gray-600">
                  Copie o arquivo .env.local.example para .env.local e preencha com suas credenciais.
                </p>
              </div>

              <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <span className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">4</span>
                  Sincronizar Agenda
                </h3>
                <p className="text-sm text-gray-600">
                  Após fazer login, clique em &ldquo;Sincronizar&rdquo; para importar seus eventos do Google Agenda.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
