-- ==============================================================================
-- PLATAFORMA TURÍSTICA DE COLOMBIA — ESQUEMA COMPLETO SUPABASE POSTGRESQL
-- ==============================================================================
-- Ejecutar en Supabase Dashboard -> SQL Editor
-- Tablas principales:
--   1. regions           6. testimonials
--   2. destinations      7. users (perfiles vinculados a auth.users)
--   3. experiences       8. favorites
--   4. gastronomy        9. contact_messages
--   5. galleries
-- Tablas operativas complementarias (conservadas):
--   company_settings, vehicles, bookings, payments, admin_users
-- Incluye índices, triggers, políticas RLS y bucket Storage 'turismo-media'.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- FUNCIÓN UTILITARIA updated_at
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 1. USUARIOS Y ADMINISTRADORES (Vinculados a Supabase Auth)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'traveler' CHECK (role IN ('traveler', 'admin', 'superadmin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Administrador',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 2. REGIONES TURÍSTICAS DE COLOMBIA (5 Regiones)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT UNIQUE NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  climate TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_regions_updated_at ON public.regions;
CREATE TRIGGER trg_regions_updated_at
  BEFORE UPDATE ON public.regions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. DESTINOS TURÍSTICOS (20 Destinos en las 5 Regiones)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  region_id UUID REFERENCES public.regions(id) ON DELETE SET NULL,
  region TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  duration TEXT NOT NULL DEFAULT '2 días / 1 noche',
  price_cop NUMERIC(12, 2) CHECK (price_cop IS NULL OR price_cop >= 0),
  max_daily_capacity INTEGER NOT NULL DEFAULT 30 CHECK (max_daily_capacity > 0),
  attractions JSONB NOT NULL DEFAULT '[]'::JSONB,
  activities JSONB NOT NULL DEFAULT '[]'::JSONB,
  representative_gastronomy JSONB NOT NULL DEFAULT '[]'::JSONB,
  location_info TEXT NOT NULL DEFAULT '',
  recommendations JSONB NOT NULL DEFAULT '[]'::JSONB,
  included_services JSONB NOT NULL DEFAULT '[]'::JSONB,
  highlights JSONB NOT NULL DEFAULT '[]'::JSONB,
  image_url TEXT NOT NULL,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::JSONB,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_destinations_region ON public.destinations(region);
CREATE INDEX IF NOT EXISTS idx_destinations_department ON public.destinations(department);
CREATE INDEX IF NOT EXISTS idx_destinations_active ON public.destinations(active);

DROP TRIGGER IF EXISTS trg_destinations_updated_at ON public.destinations;
CREATE TRIGGER trg_destinations_updated_at
  BEFORE UPDATE ON public.destinations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 4. EXPERIENCIAS TURÍSTICAS (8 Categorías)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Aventura',
      'Ecoturismo',
      'Turismo cultural',
      'Turismo gastronómico',
      'Turismo de playa',
      'Turismo histórico',
      'Turismo rural',
      'Turismo de naturaleza'
    )
  ),
  region TEXT NOT NULL,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  destination_slug TEXT DEFAULT '',
  destination_name TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT 'Medio día',
  difficulty TEXT NOT NULL DEFAULT 'Moderada',
  description TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::JSONB,
  image_url TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_experiences_category ON public.experiences(category);
CREATE INDEX IF NOT EXISTS idx_experiences_region ON public.experiences(region);

DROP TRIGGER IF EXISTS trg_experiences_updated_at ON public.experiences;
CREATE TRIGGER trg_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. GASTRONOMÍA COLOMBIANA
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gastronomy (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  origin TEXT NOT NULL,
  description TEXT NOT NULL,
  ingredients JSONB NOT NULL DEFAULT '[]'::JSONB,
  image_url TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gastronomy_region ON public.gastronomy(region);

DROP TRIGGER IF EXISTS trg_gastronomy_updated_at ON public.gastronomy;
CREATE TRIGGER trg_gastronomy_updated_at
  BEFORE UPDATE ON public.gastronomy
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 6. GALERÍAS FOTOGRÁFICAS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.galleries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_galleries_destination ON public.galleries(destination_id);

-- ------------------------------------------------------------------------------
-- 7. TESTIMONIOS DE VIAJEROS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  origin_city TEXT NOT NULL DEFAULT '',
  destination_name TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  approved BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. FAVORITOS DE USUARIOS REGISTRADOS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, destination_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON public.favorites(user_id);

-- ------------------------------------------------------------------------------
-- 9. MENSAJES DE CONTACTO
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo', 'leido', 'respondido')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- TABLAS OPERATIVAS COMPLEMENTARIAS (Configuración, Vehículos, Reservas, Pagos)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.company_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  trade_name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  logo_url TEXT DEFAULT '',
  description TEXT NOT NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT TRUE,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Bogotá D.C., Colombia',
  rnt_notice TEXT DEFAULT '',
  social_instagram TEXT DEFAULT '',
  social_facebook TEXT DEFAULT '',
  social_tiktok TEXT DEFAULT '',
  social_youtube TEXT DEFAULT '',
  booking_terms TEXT NOT NULL,
  hero_image_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0 AND capacity <= 80),
  description TEXT NOT NULL,
  features JSONB NOT NULL DEFAULT '[]'::JSONB,
  included_services JSONB NOT NULL DEFAULT '[]'::JSONB,
  rate_cop NUMERIC(12, 2) CHECK (rate_cop IS NULL OR rate_cop >= 0),
  rate_unit TEXT NOT NULL DEFAULT 'por recorrido',
  image_url TEXT NOT NULL,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::JSONB,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT UNIQUE NOT NULL,
  destination_id UUID REFERENCES public.destinations(id) ON DELETE SET NULL,
  destination_name TEXT NOT NULL,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_name TEXT NOT NULL,
  travel_date DATE NOT NULL,
  passengers INTEGER NOT NULL CHECK (passengers > 0 AND passengers <= 80),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  notes TEXT DEFAULT '',
  destination_subtotal_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  vehicle_subtotal_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount_cop NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'confirmada', 'pagada', 'cancelada')),
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reference TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL DEFAULT 'wompi',
  provider_environment TEXT NOT NULL DEFAULT 'sandbox' CHECK (provider_environment IN ('sandbox', 'production', 'unconfigured')),
  provider_transaction_id TEXT UNIQUE,
  payment_method TEXT DEFAULT '',
  amount_cop NUMERIC(12, 2) NOT NULL,
  amount_in_cents BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'COP',
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'aprobado', 'rechazado', 'expirado')),
  verified_by_server BOOLEAN NOT NULL DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  provider_payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- POLÍTICAS ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gastronomy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Lectura pública de catálogos
CREATE POLICY "Public read regions" ON public.regions FOR SELECT USING (TRUE);
CREATE POLICY "Public read destinations" ON public.destinations FOR SELECT USING (active = TRUE OR public.is_admin());
CREATE POLICY "Public read experiences" ON public.experiences FOR SELECT USING (active = TRUE OR public.is_admin());
CREATE POLICY "Public read gastronomy" ON public.gastronomy FOR SELECT USING (TRUE);
CREATE POLICY "Public read galleries" ON public.galleries FOR SELECT USING (TRUE);
CREATE POLICY "Public read testimonials" ON public.testimonials FOR SELECT USING (approved = TRUE OR public.is_admin());
CREATE POLICY "Public read company_settings" ON public.company_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read vehicles" ON public.vehicles FOR SELECT USING (active = TRUE OR public.is_admin());

-- Escritura exclusiva para administradores
CREATE POLICY "Admin manage regions" ON public.regions FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage destinations" ON public.destinations FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage experiences" ON public.experiences FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage gastronomy" ON public.gastronomy FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage galleries" ON public.galleries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage testimonials" ON public.testimonials FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage company_settings" ON public.company_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage vehicles" ON public.vehicles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage bookings" ON public.bookings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin read payments" ON public.payments FOR SELECT USING (public.is_admin());

-- Usuarios y favoritos: cada usuario gestiona únicamente su propio perfil y sus favoritos
CREATE POLICY "Users read own profile" ON public.users FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.users FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id AND role = 'traveler');
CREATE POLICY "Admins read own record" ON public.admin_users FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users manage own favorites" ON public.favorites
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Mensajes de contacto: cualquier visitante puede enviar, solo admin lee/gestiona
CREATE POLICY "Public insert contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage contact_messages" ON public.contact_messages FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET 'turismo-media'
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('turismo-media', 'turismo-media', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view turismo-media"
  ON storage.objects FOR SELECT USING (bucket_id = 'turismo-media');
CREATE POLICY "Admin upload turismo-media"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'turismo-media' AND public.is_admin());
CREATE POLICY "Admin delete turismo-media"
  ON storage.objects FOR DELETE USING (bucket_id = 'turismo-media' AND public.is_admin());

-- ------------------------------------------------------------------------------
-- SEED DE REGIONES (5 Regiones de Colombia)
-- ------------------------------------------------------------------------------
INSERT INTO public.regions (slug, name, subtitle, description, climate, image_url) VALUES
('caribe', 'Caribe', 'Playas turquesa, historia colonial y cultura vallenata', 'Desde la Ciudad Amurallada de Cartagena hasta las dunas de La Guajira y el mar de los siete colores en San Andrés.', 'Cálido tropical (26°C - 33°C)', 'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1200&q=80'),
('andina', 'Andina', 'Cordilleras, café de origen, pueblos patrimonio y ciudades vibrantes', 'El corazón montañoso de Colombia: Bogotá, Medellín, Eje Cafetero, Villa de Leyva, Barichara y el Cañón del Chicamocha.', 'Templado a frío de montaña (12°C - 24°C)', 'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80'),
('pacifica', 'Pacífica', 'Selva húmeda, ballenas jorobadas y playas vírgenes', 'Uno de los territorios más biodiversos del planeta: Nuquí, Bahía Solano y Buenaventura, con gastronomía del mar inigualable.', 'Húmedo tropical (24°C - 30°C)', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'),
('amazonia', 'Amazonía', 'El pulmón verde del mundo y culturas indígenas milenarias', 'Navega el río Amazonas desde Leticia hasta el Parque Nacional Natural Amacayacu entre delfines rosados y selva infinita.', 'Selvático cálido y húmedo (25°C - 32°C)', 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80'),
('orinoquia', 'Orinoquía', 'Llanuras infinitas, joropo y el río de los cinco colores', 'Atardeceres dorados en los Llanos Orientales, Villavicencio y la maravilla natural de Caño Cristales en la Serranía de la Macarena.', 'Cálido de sabana (24°C - 34°C)', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80')
ON CONFLICT (slug) DO NOTHING;
