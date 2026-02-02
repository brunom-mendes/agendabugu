import { signInWithGoogle } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Users, Heart, ArrowRight } from "lucide-react"

export default function LoginPage() {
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
        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-12 items-center">
          {/* Left - Info */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-amber-900 mb-4">
                Mapa de Relacionamento
              </h1>
              <p className="text-xl text-amber-700">
                Transforme eventos em relacionamentos ativos com seus clientes.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-6 h-6 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">Sincroniza com Google Agenda</h3>
                  <p className="text-amber-700">Seus eventos são importados automaticamente</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">Gestão de Clientes</h3>
                  <p className="text-amber-700">Acompanhe cada cliente e seu histórico</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Heart className="w-6 h-6 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">Rituais de Relacionamento</h3>
                  <p className="text-amber-700">Nunca esqueça de agradecer ou reconectar</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Login Card */}
          <Card className="shadow-xl border-0">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl">Bem-vindo!</CardTitle>
              <CardDescription className="text-base">
                Entre com sua conta Google para começar a organizar seus relacionamentos
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form action={signInWithGoogle}>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base bg-amber-600 hover:bg-amber-700"
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Entrar com Google
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </form>

              <p className="text-xs text-center text-muted-foreground mt-6">
                Ao entrar, você concorda em permitir acesso de leitura à sua Google Agenda
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-amber-700">
        <p>&copy; {new Date().getFullYear()} AgendaBugu. Feito com carinho para seu negócio.</p>
      </footer>
    </div>
  )
}
