-- Mapa de Relacionamento - Schema Inicial
-- Execute este SQL no Supabase SQL Editor

-- ============================================
-- TABELAS
-- ============================================

-- Tabela de usuários (estende auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  google_refresh_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  notes TEXT,
  relationship_stage TEXT DEFAULT 'new' CHECK (relationship_stage IN ('new', 'active', 'nurturing', 'dormant', 'vip')),
  first_event_date TIMESTAMPTZ,
  last_event_date TIMESTAMPTZ,
  total_events INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de eventos
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  google_event_id TEXT,
  title TEXT NOT NULL,
  description TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  event_type TEXT DEFAULT 'other' CHECK (event_type IN ('birthday', 'corporate', 'wedding', 'baby_shower', 'graduation', 'reunion', 'other')),
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'today', 'completed', 'cancelled')),
  memory TEXT,
  location TEXT,
  guests_count INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de rituais de pós-evento
CREATE TABLE IF NOT EXISTS public.rituals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  ritual_type TEXT NOT NULL CHECK (ritual_type IN ('thank_you', 'memory', 'anniversary', 'invitation')),
  scheduled_date TIMESTAMPTZ NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  message_template TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de notas de eventos
CREATE TABLE IF NOT EXISTS public.event_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de tags de clientes
CREATE TABLE IF NOT EXISTS public.client_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  tag_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, tag_name)
);

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_clients_user_id ON public.clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_relationship_stage ON public.clients(relationship_stage);
CREATE INDEX IF NOT EXISTS idx_events_user_id ON public.events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_client_id ON public.events(client_id);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON public.events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);
CREATE INDEX IF NOT EXISTS idx_events_google_event_id ON public.events(google_event_id);
CREATE INDEX IF NOT EXISTS idx_rituals_event_id ON public.rituals(event_id);
CREATE INDEX IF NOT EXISTS idx_rituals_scheduled_date ON public.rituals(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_rituals_completed ON public.rituals(completed);
CREATE INDEX IF NOT EXISTS idx_event_notes_event_id ON public.event_notes(event_id);
CREATE INDEX IF NOT EXISTS idx_client_tags_client_id ON public.client_tags(client_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rituals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_tags ENABLE ROW LEVEL SECURITY;

-- Políticas para users
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Políticas para clients
CREATE POLICY "Users can view own clients" ON public.clients
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients" ON public.clients
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients" ON public.clients
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients" ON public.clients
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para events
CREATE POLICY "Users can view own events" ON public.events
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own events" ON public.events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own events" ON public.events
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own events" ON public.events
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas para rituals
CREATE POLICY "Users can view own rituals" ON public.rituals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = rituals.event_id 
      AND events.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own rituals" ON public.rituals
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = rituals.event_id 
      AND events.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own rituals" ON public.rituals
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = rituals.event_id 
      AND events.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own rituals" ON public.rituals
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = rituals.event_id 
      AND events.user_id = auth.uid()
    )
  );

-- Políticas para event_notes
CREATE POLICY "Users can view own event notes" ON public.event_notes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = event_notes.event_id 
      AND events.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own event notes" ON public.event_notes
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = event_notes.event_id 
      AND events.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own event notes" ON public.event_notes
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = event_notes.event_id 
      AND events.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own event notes" ON public.event_notes
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE events.id = event_notes.event_id 
      AND events.user_id = auth.uid()
    )
  );

-- Políticas para client_tags
CREATE POLICY "Users can view own client tags" ON public.client_tags
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.clients 
      WHERE clients.id = client_tags.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own client tags" ON public.client_tags
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.clients 
      WHERE clients.id = client_tags.client_id 
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own client tags" ON public.client_tags
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.clients 
      WHERE clients.id = client_tags.client_id 
      AND clients.user_id = auth.uid()
    )
  );

-- ============================================
-- TRIGGERS
-- ============================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers de updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para criar perfil de usuário automaticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil quando usuário se registra
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Função para atualizar estatísticas do cliente
CREATE OR REPLACE FUNCTION update_client_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    IF NEW.client_id IS NOT NULL THEN
      UPDATE public.clients SET
        total_events = (
          SELECT COUNT(*) FROM public.events 
          WHERE client_id = NEW.client_id AND status != 'cancelled'
        ),
        first_event_date = (
          SELECT MIN(start_date) FROM public.events 
          WHERE client_id = NEW.client_id AND status != 'cancelled'
        ),
        last_event_date = (
          SELECT MAX(start_date) FROM public.events 
          WHERE client_id = NEW.client_id AND status != 'cancelled'
        )
      WHERE id = NEW.client_id;
    END IF;
  END IF;
  
  IF TG_OP = 'DELETE' OR TG_OP = 'UPDATE' THEN
    IF OLD.client_id IS NOT NULL AND (TG_OP = 'DELETE' OR OLD.client_id != NEW.client_id) THEN
      UPDATE public.clients SET
        total_events = (
          SELECT COUNT(*) FROM public.events 
          WHERE client_id = OLD.client_id AND status != 'cancelled'
        ),
        first_event_date = (
          SELECT MIN(start_date) FROM public.events 
          WHERE client_id = OLD.client_id AND status != 'cancelled'
        ),
        last_event_date = (
          SELECT MAX(start_date) FROM public.events 
          WHERE client_id = OLD.client_id AND status != 'cancelled'
        )
      WHERE id = OLD.client_id;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_client_stats_on_event
  AFTER INSERT OR UPDATE OR DELETE ON public.events
  FOR EACH ROW EXECUTE FUNCTION update_client_stats();
