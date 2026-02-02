# AgendaBugu - Mapa de Relacionamento

Sistema de CRM focado em relacionamento contínuo com clientes, integrado ao Google Agenda.

## Visão Geral

O AgendaBugu transforma eventos registrados na agenda em relacionamentos ativos com clientes. É uma plataforma que:

- **Sincroniza com Google Agenda**: Importa automaticamente eventos da sua agenda
- **Organiza Clientes**: Cadastra e classifica clientes por estágio de relacionamento
- **Registra Memórias**: Permite registrar observações e detalhes importantes de cada evento
- **Automatiza Rituais**: Cria lembretes de pós-evento (agradecimento, lembrança, aniversário)
- **Facilita Recontato**: Gera links de WhatsApp para facilitar a comunicação

## Stack Tecnológica

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes + Server Actions
- **Banco de Dados**: Supabase (PostgreSQL)
- **Autenticação**: Supabase Auth com Google OAuth
- **APIs**: Google Calendar API

## Configuração

### 1. Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com)
- Projeto no [Google Cloud Console](https://console.cloud.google.com)

### 2. Configurar Supabase

1. Crie um novo projeto no Supabase
2. Vá em **Authentication > Providers** e habilite o Google
3. Configure as credenciais OAuth do Google
4. Vá em **SQL Editor** e execute o conteúdo do arquivo `supabase/migrations/001_initial_schema.sql`

### 3. Configurar Google Cloud

1. Crie um novo projeto no Google Cloud Console
2. Habilite a **Google Calendar API**
3. Configure a **Tela de Consentimento OAuth**:
   - Tipo: Externo
   - Escopos: `email`, `profile`, `calendar.readonly`
4. Crie credenciais **OAuth 2.0 - ID do Cliente**:
   - Tipo: Aplicativo da Web
   - URIs de redirecionamento autorizados:
     - `http://localhost:3000/auth/callback` (desenvolvimento)
     - `https://seu-dominio.com/auth/callback` (produção)
     - `https://<seu-projeto>.supabase.co/auth/v1/callback` (Supabase)

### 4. Variáveis de Ambiente

Copie o arquivo `.env.local.example` para `.env.local` e preencha:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key

# Google OAuth (use as mesmas credenciais no Supabase)
GOOGLE_CLIENT_ID=seu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu_client_secret

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Instalar e Executar

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Estrutura do Projeto

```
src/
├── app/
│   ├── (dashboard)/        # Páginas protegidas
│   │   ├── dashboard/      # Dashboard principal
│   │   ├── clientes/       # Gestão de clientes
│   │   ├── eventos/        # Visualização de eventos
│   │   ├── rituais/        # Sistema de rituais
│   │   └── configuracoes/  # Configurações
│   ├── auth/               # Callback de autenticação
│   ├── login/              # Página de login
│   └── api/                # API routes
├── components/
│   ├── ui/                 # Componentes base (shadcn-style)
│   ├── dashboard/          # Componentes do dashboard
│   ├── clients/            # Componentes de clientes
│   ├── events/             # Componentes de eventos
│   └── rituals/            # Componentes de rituais
├── lib/
│   ├── supabase/           # Configuração do Supabase
│   ├── google/             # Integração Google Calendar
│   ├── actions/            # Server Actions
│   └── utils.ts            # Utilitários
└── types/                  # Tipos TypeScript
```

## Funcionalidades

### Dashboard
- Visão geral de eventos próximos e recentes
- Estatísticas de clientes e rituais pendentes
- Acesso rápido às principais funcionalidades

### Clientes
- Cadastro manual de clientes
- Criação automática a partir de eventos sincronizados
- Classificação por estágio (Novo, Ativo, Nutrição, Dormindo, VIP)
- Histórico de eventos por cliente
- Link direto para WhatsApp

### Eventos
- Sincronização automática com Google Agenda
- Classificação por tipo (Aniversário, Corporativo, Casamento, etc.)
- Registro de memórias e observações
- Vinculação com clientes

### Rituais
- Agradecimento (24h após evento)
- Lembrança (30 dias após)
- Aniversário do evento (1 ano)
- Templates de mensagem para WhatsApp
- Controle de pendências e atrasados

## Deploy

### Vercel (Recomendado)

1. Faça push do código para o GitHub
2. Importe o projeto na Vercel
3. Configure as variáveis de ambiente
4. Deploy automático

### Outras Plataformas

O projeto pode ser deployado em qualquer plataforma que suporte Next.js:
- Netlify
- Railway
- Render
- AWS Amplify

## Licença

Este projeto foi desenvolvido para uso interno. Todos os direitos reservados.

---

Desenvolvido com ❤️ para o AgendaBugu
