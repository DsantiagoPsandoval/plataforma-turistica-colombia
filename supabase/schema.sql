-- ==============================================================================
-- PLATAFORMA WEB TURÍSTICA COLOMBIA — ESQUEMA SUPABASE POSTGRESQL
-- ==============================================================================
-- Ejecutar en Supabase Dashboard -> SQL Editor
-- Incluye tablas, índices, triggers, políticas RLS, Storage y datos iniciales
-- de demostración claramente identificados.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. FUNCIÓN UTILITARIA PARA updated_at
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 2. TABLA DE ADMINISTRADORES AUTORIZADOS (Vinculada a Supabase Auth)
-- ------------------------------------------------------------------------------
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
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- 3. CONFIGURACIÓN EDITABLE DE LA EMPRESA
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
  rnt_notice TEXT DEFAULT 'Información de demostración — Configure su Registro Nacional de Turismo (RNT) en el panel administrativo.',
  social_instagram TEXT DEFAULT '',
  social_facebook TEXT DEFAULT '',
  social_tiktok TEXT DEFAULT '',
  social_youtube TEXT DEFAULT '',
  booking_terms TEXT NOT NULL,
  hero_image_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_company_settings_updated_at ON public.company_settings;
CREATE TRIGGER trg_company_settings_updated_at
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 4. CATÁLOGO DE DESTINOS TURÍSTICOS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  location TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  duration TEXT NOT NULL,
  price_cop NUMERIC(12, 2) CHECK (price_cop IS NULL OR price_cop >= 0),
  max_daily_capacity INTEGER NOT NULL DEFAULT 30 CHECK (max_daily_capacity > 0),
  included_services JSONB NOT NULL DEFAULT '[]'::JSONB,
  highlights JSONB NOT NULL DEFAULT '[]'::JSONB,
  image_url TEXT NOT NULL,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::JSONB,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_destinations_active ON public.destinations(active);
CREATE INDEX IF NOT EXISTS idx_destinations_featured ON public.destinations(featured) WHERE active = TRUE;

DROP TRIGGER IF EXISTS trg_destinations_updated_at ON public.destinations;
CREATE TRIGGER trg_destinations_updated_at
  BEFORE UPDATE ON public.destinations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. CATÁLOGO DE VEHÍCULOS Y TRANSPORTE TURÍSTICO
-- ------------------------------------------------------------------------------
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

CREATE INDEX IF NOT EXISTS idx_vehicles_available ON public.vehicles(available, active);

DROP TRIGGER IF EXISTS trg_vehicles_updated_at ON public.vehicles;
CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 6. SISTEMA DE RESERVAS
-- ------------------------------------------------------------------------------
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
  destination_subtotal_cop NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (destination_subtotal_cop >= 0),
  vehicle_subtotal_cop NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (vehicle_subtotal_cop >= 0),
  total_amount_cop NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount_cop >= 0),
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'confirmada', 'pagada', 'cancelada')),
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_code ON public.bookings(booking_code);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON public.bookings(LOWER(customer_email));
CREATE INDEX IF NOT EXISTS idx_bookings_date_dest ON public.bookings(travel_date, destination_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 7. TRANSACCIONES DE PAGO (WOMPI COLOMBIA)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reference TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL DEFAULT 'wompi',
  provider_environment TEXT NOT NULL DEFAULT 'sandbox' CHECK (provider_environment IN ('sandbox', 'production', 'unconfigured')),
  provider_transaction_id TEXT UNIQUE,
  payment_method TEXT DEFAULT '',
  amount_cop NUMERIC(12, 2) NOT NULL CHECK (amount_cop >= 0),
  amount_in_cents BIGINT NOT NULL CHECK (amount_in_cents >= 0),
  currency TEXT NOT NULL DEFAULT 'COP',
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'aprobado', 'rechazado', 'expirado')),
  verified_by_server BOOLEAN NOT NULL DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  provider_payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_reference ON public.payments(reference);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. MENSAJES DE CONTACTO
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
-- 9. POLÍTICAS DE SEGURIDAD A NIVEL DE FILA (ROW LEVEL SECURITY - RLS)
-- ------------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- admin_users: solo el propio admin puede leer su registro
CREATE POLICY "Admins read own record" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id);

-- company_settings: lectura pública, escritura solo administradores
CREATE POLICY "Public read company_settings" ON public.company_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin update company_settings" ON public.company_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- destinations: lectura pública de activos, CRUD completo para administradores
CREATE POLICY "Public read active destinations" ON public.destinations
  FOR SELECT USING (active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage destinations" ON public.destinations
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- vehicles: lectura pública de activos, CRUD completo para administradores
CREATE POLICY "Public read active vehicles" ON public.vehicles
  FOR SELECT USING (active = TRUE OR public.is_admin());
CREATE POLICY "Admin manage vehicles" ON public.vehicles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- bookings: sin lectura pública directa (las consultas públicas pasan por el backend validando código + correo)
CREATE POLICY "Admin manage bookings" ON public.bookings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- payments: sin lectura/escritura pública directa (solo backend con service role o admin)
CREATE POLICY "Admin read payments" ON public.payments
  FOR SELECT USING (public.is_admin());

-- contact_messages: inserción pública permitida, lectura/gestión solo administradores
CREATE POLICY "Public insert contact_messages" ON public.contact_messages
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage contact_messages" ON public.contact_messages
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 10. SUPABASE STORAGE BUCKET PARA FOTOGRAFÍAS
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('turismo-media', 'turismo-media', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view turismo-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'turismo-media');

CREATE POLICY "Admin upload turismo-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'turismo-media' AND public.is_admin());

CREATE POLICY "Admin delete turismo-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'turismo-media' AND public.is_admin());

-- ------------------------------------------------------------------------------
-- 11. DATOS INICIALES DE DEMOSTRACIÓN (CLARAMENTE IDENTIFICADOS)
-- ------------------------------------------------------------------------------
INSERT INTO public.company_settings (
  id, trade_name, tagline, description, is_demo_data,
  phone, whatsapp, email, address, city,
  social_instagram, social_facebook, social_tiktok, booking_terms, hero_image_url
) VALUES (
  1,
  'Rutas de Colombia (Demo)',
  'Turismo, transporte especial y experiencias auténticas por toda Colombia',
  'Información de demostración editable desde el panel administrativo. Operamos recorridos turísticos personalizados y transporte especial de pasajeros hacia los destinos más emblemáticos de Colombia con vehículos modernos, conductores certificados y respaldo en cada kilómetro.',
  TRUE,
  '+57 300 000 0000',
  '573000000000',
  'reservas@rutasdecolombia-demo.com.co',
  'Dirección de demostración — Editar en Panel Administrativo',
  'Bogotá D.C., Colombia',
  'https://instagram.com',
  'https://facebook.com',
  'https://tiktok.com',
  'Las reservas quedan sujetas a confirmación de pago verificado por pasarela Wompi o aprobación administrativa. Cancelaciones con 72 horas de anticipación permiten reprogramación sin penalidad. Todos los vehículos cuentan con SOAT y pólizas de transporte especial vigentes.',
  'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1920&q=85'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.destinations (
  slug, name, region, location, short_description, description, duration, price_cop, max_daily_capacity,
  included_services, highlights, image_url, featured
) VALUES
(
  'cartagena-de-indias',
  'Cartagena de Indias',
  'Caribe',
  'Bolívar, Colombia',
  'Ciudad amurallada, arquitectura colonial, brisa caribeña e Islas del Rosario.',
  'Recorre el centro histórico declarado Patrimonio de la Humanidad por la UNESCO, camina por sus murallas al atardecer, visita el Castillo de San Felipe y disfruta de traslados privados hacia las playas cristalinas del Caribe colombiano.',
  '3 días / 2 noches',
  680000,
  35,
  '["Transporte turístico climatizado","Recorrido guiado por la Ciudad Amurallada","Visita panorámica al Castillo San Felipe","Seguro de asistencia al viajero","Acompañamiento logístico 24/7"]'::JSONB,
  '["Centro Histórico y Getsemaní","Atardecer en las Murallas","Opción de pasadía a Islas del Rosario"]'::JSONB,
  'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'santa-marta',
  'Santa Marta',
  'Caribe',
  'Magdalena, Colombia',
  'La bahía más linda de América entre la Sierra Nevada y el mar Caribe.',
  'Descubre la historia de la ciudad más antigua de Colombia, sus playas doradas como Playa Blanca y Bahía Concha, y la cercanía a los paisajes mágicos de Minca en la Sierra Nevada.',
  '3 días / 2 noches',
  590000,
  30,
  '["Transporte turístico privado o grupal","City tour histórico y Quinta de San Pedro Alejandrino","Traslado a playas seleccionadas","Seguro de viaje","Guía local certificado"]'::JSONB,
  '["Bahía de Santa Marta","Quinta de San Pedro Alejandrino","Miradores de Minca"]'::JSONB,
  'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'parque-tayrona',
  'Parque Nacional Natural Tayrona',
  'Caribe',
  'Magdalena, Colombia',
  'Selva tropical que se funde con playas vírgenes y senderos ancestrales.',
  'Vive una expedición inolvidable entre bosques húmedos, miradores naturales y bahías de aguas turquesas como Cabo San Juan del Guía, Arrecifes y La Piscina con logística completa desde Santa Marta.',
  'Full Day (1 día)',
  245000,
  25,
  '["Transporte ida y regreso desde Santa Marta","Ingreso al Parque Nacional Natural Tayrona","Guía baquiano autorizado","Póliza de asistencia médica","Hidratación en ruta"]'::JSONB,
  '["Cabo San Juan del Guía","Sendero ecológico Arrecifes","Playa La Piscina"]'::JSONB,
  'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'medellin',
  'Medellín',
  'Andina',
  'Antioquia, Colombia',
  'La ciudad de la eterna primavera: innovación, cultura paisa y miradores.',
  'Explora la transformación urbana y cultural de Medellín visitando la Comuna 13, Plaza Botero, Pueblito Paisa, Metro Cable y los cafetales cercanos con transporte puerta a puerta.',
  '2 días / 1 noche',
  420000,
  40,
  '["Transporte en vehículo climatizado","Recorrido cultural Comuna 13 y grafitería","Experiencia Metro Cable y Parque Arví","Guía profesional bilingüe opcional","Seguro de pasajeros"]'::JSONB,
  '["Comuna 13 y escaleras eléctricas","Plaza Botero","Mirador de Las Palmas"]'::JSONB,
  'https://images.unsplash.com/photo-1599413955192-1b80b6497111?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'eje-cafetero',
  'Eje Cafetero',
  'Andina',
  'Quindío, Risaralda y Caldas',
  'Valle de Cocora, palmas de cera gigantes, fincas cafeteras y pueblos de colores.',
  'Sumérgete en el Paisaje Cultural Cafetero recorriendo Salento, Filandia, el imponente Valle de Cocora y una finca tradicional donde conocerás todo el proceso del café de origen colombiano.',
  '3 días / 2 noches',
  640000,
  30,
  '["Transporte turístico durante todo el circuito","Experiencia cafetera con degustación","Traslado al Valle de Cocora","Visita a Salento y Filandia","Seguro de asistencia"]'::JSONB,
  '["Palmas de cera del Valle de Cocora","Finca cafetera tradicional","Arquitectura colorida de Salento"]'::JSONB,
  'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'villa-de-leyva',
  'Villa de Leyva',
  'Andina',
  'Boyacá, Colombia',
  'Calles empedradas, arquitectura colonial y una de las plazas más grandes de América.',
  'Escápate a un destino lleno de calma, historia y paisajes semidesérticos. Visita la Plaza Mayor, los Pozos Azules, la Casa Terracota y viñedos locales con transporte cómodo desde Bogotá.',
  'Full Day o 2 días',
  260000,
  35,
  '["Transporte ida y regreso","Recorrido por el centro histórico","Parada en Pozos Azules y Casa Terracota","Conductor turístico especializado","Seguro contractual"]'::JSONB,
  '["Plaza Mayor empedrada","Pozos Azules","Casa Terracota y museo fósil"]'::JSONB,
  'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
  FALSE
),
(
  'barichara',
  'Barichara',
  'Andina',
  'Santander, Colombia',
  'El pueblito más lindo de Colombia: piedra tallada, miradores y paz absoluta.',
  'Camina por calles empedradas de arquitectura colonial impecable, recorre el Camino Real hasta Guane y contempla el cañón del río Suárez con gastronomía santandereana auténtica.',
  '2 días / 1 noche',
  490000,
  24,
  '["Transporte turístico confortable","Recorrido patrimonial por Barichara","Caminata guiada por el Camino Real a Guane","Seguro de asistencia","Coordinador de viaje"]'::JSONB,
  '["Mirador del Cañón del Suárez","Camino Real a Guane","Talleres de piedra y papel artesanal"]'::JSONB,
  'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
  FALSE
),
(
  'santander-aventura',
  'Santander (San Gil y Chicamocha)',
  'Andina',
  'Santander, Colombia',
  'Capital de la aventura colombiana y el majestuoso Cañón del Chicamocha.',
  'Combina adrenalina y paisajes monumentales: teleférico sobre el Cañón del Chicamocha, rafting en el río Fonce, parapente y visitas a cascadas naturales con operadores certificados.',
  '3 días / 2 noches',
  610000,
  28,
  '["Transporte interdepartamental y traslados locales","Visita al Parque Nacional del Chicamocha","Actividad de aventura guiada (rafting o senderismo)","Póliza de accidentes y asistencia","Logística integral"]'::JSONB,
  '["Cañón del Chicamocha","Rafting en San Gil","Cascadas de Juan Curí"]'::JSONB,
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  FALSE
),
(
  'guatape',
  'Guatapé y Piedra del Peñol',
  'Andina',
  'Antioquia, Colombia',
  'Zócalos coloridos, embalse esmeralda y 708 escalones hacia la mejor vista.',
  'Disfruta un recorrido clásico desde Medellín hacia el municipio de los zócalos, sube a la imponente Piedra del Peñol y navega por la represa disfrutando del clima templado antioqueño.',
  'Full Day (1 día)',
  195000,
  40,
  '["Transporte turístico ida y regreso","Recorrido por la calle de los zócalos","Parada en la Piedra del Peñol","Paseo panorámico por el embalse","Seguro de viaje"]'::JSONB,
  '["Piedra del Peñol","Calle del Recuerdo y zócalos","Navegación por el embalse"]'::JSONB,
  'https://images.unsplash.com/photo-1597047084897-51e81819a499?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'san-andres',
  'San Andrés Islas',
  'Insular',
  'Archipiélago de San Andrés, Colombia',
  'El mar de los siete colores, arrecifes coralinos y cultura raizal.',
  'Relájate en el Caribe insular con traslados aeropuerto-hotel, vuelta a la isla, excursión a Johnny Cay y Acuario, y acompañamiento para disfrutar las mejores playas de arena blanca.',
  '4 días / 3 noches',
  890000,
  20,
  '["Traslados aeropuerto - hotel - aeropuerto","Vuelta a la isla en transporte turístico","Excursión al Acuario y Haynes Cay","Asistencia médica al viajero","Soporte local permanente"]'::JSONB,
  '["Mar de los 7 colores","Johnny Cay y El Acuario","West View y La Piscinita"]'::JSONB,
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  TRUE
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.vehicles (
  slug, name, vehicle_type, capacity, description, features, included_services, rate_cop, rate_unit, image_url, available
) VALUES
(
  'suv-4x4-ejecutiva',
  'Camioneta SUV 4x4 Ejecutiva',
  'Camioneta 4x4',
  4,
  'Ideal para parejas, familias pequeñas y rutas de montaña o destapadas como Valle de Cocora, Minca y Santander.',
  '["Tracción 4x4","Aire acondicionado dual","Sillas en cuero","Cargadores USB","GPS y rastreo satelital"]'::JSONB,
  '["Conductor profesional certificado","SOAT y póliza contractual/extracontractual","Asistencia en carretera 24/7"]'::JSONB,
  420000,
  'por recorrido',
  'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'van-ejecutiva-10',
  'Van Ejecutiva Turística (10 pax)',
  'Van Ejecutiva',
  10,
  'Perfecta para grupos familiares o corporativos que buscan comodidad, amplio espacio de equipaje y traslados ágiles.',
  '["Aire acondicionado panorámico","Sillas reclinables con cinturón 3 puntos","Amplia bodega de equipaje","Wi-Fi a bordo","Sistema de audio"]'::JSONB,
  '["Conductor profesional de turismo","Peajes principales en ruta","Pólizas de transporte especial vigentes"]'::JSONB,
  580000,
  'por recorrido',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'van-turistica-15',
  'Van Sprinter Turística (15 pax)',
  'Van Turística',
  15,
  'Vehículo versátil de techo alto diseñado para recorridos intermunicipales y circuitos por el Eje Cafetero, Boyacá o Caribe.',
  '["Techo alto panorámico","Aire acondicionado central","Puertos USB por fila","Micrófono para guía","Monitoreo satelital"]'::JSONB,
  '["Conductor especializado en rutas turísticas","Póliza de pasajeros","Botiquín y kit de seguridad"]'::JSONB,
  740000,
  'por recorrido',
  'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'microbus-especial-19',
  'Microbús Especial (19 pax)',
  'Microbús',
  19,
  'Excelente equilibrio entre maniobrabilidad y capacidad para grupos medianos, excursiones y eventos empresariales.',
  '["Sillas ergonómicas reclinables","Aire acondicionado de alto rendimiento","Pantallas multimedia","Bodega trasera","Cinturones en todos los puestos"]'::JSONB,
  '["Conductor certificado","Seguro contractual y extracontractual","Coordinación de horarios"]'::JSONB,
  920000,
  'por recorrido',
  'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'buseta-turistica-28',
  'Buseta Turística Panorámica (28 pax)',
  'Buseta Turística',
  28,
  'Diseñada para recorridos de larga distancia con ventanales panorámicos, gran confort y amplia capacidad de maletas.',
  '["Ventanales panorámicos con filtro UV","Aire acondicionado","Sistema de sonido y micrófono","Bodegas laterales","Suspensión confortable"]'::JSONB,
  '["Conductor profesional de carretera","Pólizas legales de turismo","Soporte logístico permanente"]'::JSONB,
  1250000,
  'por recorrido',
  'https://images.unsplash.com/photo-1564694202883-46e7448c1b26?auto=format&fit=crop&w=1200&q=80',
  TRUE
),
(
  'bus-gran-turismo-40',
  'Bus Gran Turismo (40 pax)',
  'Bus Turístico',
  40,
  'Máximo confort para excursiones grandes, grupos institucionales y circuitos nacionales con baño a bordo y entretenimiento.',
  '["Baño a bordo","Sillas semicama reclinables","Aire acondicionado climatizado","Pantallas HD y Wi-Fi","Amplias bodegas inferiores"]'::JSONB,
  '["Dos conductores para rutas largas","Pólizas de cobertura total","Asistencia vial nacional"]'::JSONB,
  1780000,
  'por recorrido',
  'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?auto=format&fit=crop&w=1200&q=80',
  TRUE
)
ON CONFLICT (slug) DO NOTHING;
