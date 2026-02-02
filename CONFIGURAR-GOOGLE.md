# Configurar Login com Google (AgendaBugu)

Siga estes passos na ordem. Você vai configurar **dois lugares**: Google Cloud Console e Supabase.

---

## Parte 1: Google Cloud Console

### 1.1 Criar ou escolher o projeto

1. Acesse: **https://console.cloud.google.com**
2. No topo da página, clique no **seletor de projetos** (ao lado de "Google Cloud").
3. Clique em **"Novo projeto"**.
4. Nome sugerido: **agendabugu** (ou outro).
5. Clique em **"Criar"** e aguarde. Depois, selecione esse projeto no seletor.

---

### 1.2 Tela de consentimento OAuth

1. No menu lateral: **APIs e serviços** → **Tela de consentimento OAuth**.
2. Se perguntar o tipo de usuário, escolha **"Externo"** (para qualquer conta Google) e clique em **"Criar"**.
3. Preencha:
   - **Nome do app**: AgendaBugu (ou o nome do seu negócio).
   - **E-mail de suporte do usuário**: seu e-mail.
   - **Domínios autorizados**: deixe em branco por enquanto (em produção você coloca seu domínio).
4. Clique em **"Salvar e continuar"**.
5. Em **Escopos**: clique em **"Adicionar ou remover escopos"**.
   - Marque: **`.../auth/userinfo.email`**, **`.../auth/userinfo.profile`** e **`.../auth/calendar.readonly`** (para ler a agenda).
   - Confirme com **"Atualizar"** e depois **"Salvar e continuar"**.
6. Em **Usuários de teste** (se aparecer): adicione seu e-mail para testar. Depois **"Salvar e continuar"**.
7. Revise e volte ao painel.

---

### 1.3 Habilitar a Google Calendar API

1. No menu: **APIs e serviços** → **Biblioteca**.
2. Pesquise por **"Google Calendar API"**.
3. Clique nela e depois em **"Ativar"**.

---

### 1.4 Criar credenciais OAuth (Client ID e Secret)

1. No menu: **APIs e serviços** → **Credenciais**.
2. Clique em **"+ Criar credenciais"** → **"ID do cliente OAuth"**.
3. **Tipo de aplicativo**: **"Aplicativo da Web"**.
4. **Nome**: por exemplo **AgendaBugu Web**.
5. Em **"URIs de redirecionamento autorizados"**, clique em **"+ Adicionar URI"** e adicione **um por vez**:

   **URI 1 – seu app Next.js (desenvolvimento):**
   ```
   http://localhost:3000/auth/callback
   ```

   **URI 2 – Supabase (obrigatório para o login funcionar):**
   ```
   https://pkcokyhphhdxklxqmyzz.supabase.co/auth/v1/callback
   ```
   > Troque `pkcokyhphhdxklxqmyzz` pelo **Project ID** do seu projeto no Supabase (em Project Settings → General → Project ID).

6. Clique em **"Criar"**.
7. Na janela que abrir, **copie** e guarde:
   - **ID do cliente** (ex.: `123456789-xxxx.apps.googleusercontent.com`) → será o **GOOGLE_CLIENT_ID**.
   - **Segredo do cliente** → será o **GOOGLE_CLIENT_SECRET**.

---

## Parte 2: Supabase (Provider Google)

1. Acesse o **Supabase**: **https://supabase.com/dashboard** e abra o projeto **agendabugu**.
2. No menu lateral: **Authentication** → **Providers**.
3. Encontre **Google** e clique para expandir.
4. Ative o **toggle** "Enable Sign in with Google".
5. Cole:
   - **Client ID (for OAuth)**: o **ID do cliente** que você copiou no passo 1.4.
   - **Client Secret (for OAuth)**: o **Segredo do cliente** que você copiou no passo 1.4.
6. Clique em **"Save"**.

---

## Parte 3: Seu projeto (`.env.local`)

No arquivo **`.env.local`** na raiz do projeto AgendaBugu, preencha:

```env
# Google OAuth (os mesmos do Google Cloud)
GOOGLE_CLIENT_ID=123456789-xxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx
```

- Use exatamente o **Client ID** e o **Client Secret** que você copiou no Google Cloud.
- Salve o arquivo.

Reinicie o servidor:

```bash
npm run dev
```

---

## Resumo rápido

| Onde              | O que fazer |
|-------------------|-------------|
| Google Cloud      | Criar projeto → Tela de consentimento → Ativar Calendar API → Criar credenciais OAuth (Web) e adicionar URIs de redirecionamento (localhost + Supabase). |
| Supabase          | Authentication → Providers → Google → Ativar e colar Client ID e Client Secret. |
| Projeto (.env.local) | Colar `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`. |

---

## URI de redirecionamento do Supabase

Sempre use a URL do **seu** projeto:

```
https://SEU_PROJECT_ID.supabase.co/auth/v1/callback
```

Para ver o **Project ID**: Supabase → **Project Settings** → **General** → **Reference ID** (ou Project ID).

Exemplo: se o Reference ID for `pkcokyhphhdxklxqmyzz`, a URI fica:

```
https://pkcokyhphhdxklxqmyzz.supabase.co/auth/v1/callback
```

Depois de salvar no Google Cloud e no Supabase, teste em **http://localhost:3000/login** clicando em **"Entrar com Google"**.
