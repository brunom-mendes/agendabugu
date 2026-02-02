import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, ExternalLink, AlertCircle, CheckCircle } from "lucide-react"

export default function SetupPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const googleClientId = process.env.GOOGLE_CLIENT_ID

  const isSupabaseConfigured = supabaseUrl && !supabaseUrl.includes("seu-projeto") && supabaseKey && !supabaseKey.includes("sua_")
  const isGoogleConfigured = googleClientId && !googleClientId.includes("seu_")

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex flex-col">
      {/* Header */}
      <header className="p-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-amber-900">AgendaBugu</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-3xl">
          <Card className="shadow-xl border-0">
            <CardHeader className="text-center border-b bg-amber-50">
              <div className="flex items-center justify-center gap-2 text-amber-700 mb-2">
                <AlertCircle className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl">Configuração Necessária</CardTitle>
              <CardDescription className="text-base">
                Complete as etapas abaixo para começar a usar o sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Step 1: Supabase */}
              <div className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <span className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">1</span>
                    Configurar Supabase
                  </h3>
                  {isSupabaseConfigured ? (
                    <Badge variant="success" className="gap-1">
                      <CheckCircle className="h-3 w-3" /> Configurado
                    </Badge>
                  ) : (
                    <Badge variant="destructive">Pendente</Badge>
                  )}
                </div>
                <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1 ml-10">
                  <li>Crie uma conta em <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">supabase.com</a></li>
                  <li>Crie um novo projeto</li>
                  <li>Vá em <strong>Project Settings &gt; API</strong></li>
                  <li>Copie a <strong>Project URL</strong> e a <strong>anon public key</strong></li>
                  <li>Cole no arquivo <code className="bg-gray-100 px-1 rounded">.env.local</code></li>
                  <li>Vá em <strong>SQL Editor</strong> e execute o conteúdo de <code className="bg-gray-100 px-1 rounded">supabase/migrations/001_initial_schema.sql</code></li>
                  <li>Vá em <strong>Authentication &gt; Providers</strong> e habilite o Google</li>
                </ol>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline ml-10"
                >
                  Acessar Supabase Dashboard
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {/* Step 2: Google Cloud */}
              <div className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <span className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">2</span>
                    Configurar Google Cloud
                  </h3>
                  {isGoogleConfigured ? (
                    <Badge variant="success" className="gap-1">
                      <CheckCircle className="h-3 w-3" /> Configurado
                    </Badge>
                  ) : (
                    <Badge variant="destructive">Pendente</Badge>
                  )}
                </div>
                <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1 ml-10">
                  <li>Acesse o <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google Cloud Console</a></li>
                  <li>Crie um novo projeto</li>
                  <li>Vá em <strong>APIs & Services &gt; Library</strong> e habilite <strong>Google Calendar API</strong></li>
                  <li>Vá em <strong>APIs & Services &gt; OAuth consent screen</strong> e configure</li>
                  <li>Vá em <strong>APIs & Services &gt; Credentials</strong> e crie um <strong>OAuth 2.0 Client ID</strong></li>
                  <li>Adicione as URIs de redirecionamento no Google Cloud (Credenciais → seu Client OAuth → URIs autorizados):
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li><code className="bg-gray-100 px-1 rounded text-xs">http://localhost:3000/auth/callback</code></li>
                      <li>E esta do Supabase (troque pela URL do seu projeto se necessário):<br />
                        <code className="bg-gray-100 px-1 rounded text-xs block mt-1 p-2 break-all">
                          {process.env.NEXT_PUBLIC_SUPABASE_URL
                            ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/auth/v1/callback`
                            : "https://SEU-PROJECT-ID.supabase.co/auth/v1/callback"}
                        </code>
                      </li>
                    </ul>
                  </li>
                  <li>Copie o <strong>Client ID</strong> e <strong>Client Secret</strong> para o <code className="bg-gray-100 px-1 rounded">.env.local</code></li>
                  <li>Use as mesmas credenciais no Supabase (Authentication &gt; Providers &gt; Google)</li>
                </ol>
                <a
                  href="https://console.cloud.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline ml-10"
                >
                  Acessar Google Cloud Console
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {/* Step 3: Restart */}
              <div className="p-4 border rounded-lg space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <span className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-sm font-bold text-amber-700">3</span>
                  Reiniciar o Servidor
                </h3>
                <p className="text-sm text-gray-600 ml-10">
                  Após configurar o arquivo <code className="bg-gray-100 px-1 rounded">.env.local</code>, pare o servidor (Ctrl+C) e execute novamente:
                </p>
                <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-sm ml-10 overflow-x-auto">
                  npm run dev
                </pre>
              </div>

              {/* Status */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="font-semibold text-amber-800 mb-2">Status Atual</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>NEXT_PUBLIC_SUPABASE_URL</span>
                    <code className="bg-white px-2 py-1 rounded text-xs">
                      {supabaseUrl ? (supabaseUrl.includes("seu-projeto") ? "não configurado" : "configurado") : "não definido"}
                    </code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
                    <code className="bg-white px-2 py-1 rounded text-xs">
                      {supabaseKey ? (supabaseKey.includes("sua_") ? "não configurado" : "configurado") : "não definido"}
                    </code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>GOOGLE_CLIENT_ID</span>
                    <code className="bg-white px-2 py-1 rounded text-xs">
                      {googleClientId ? (googleClientId.includes("seu_") ? "não configurado" : "configurado") : "não definido"}
                    </code>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
