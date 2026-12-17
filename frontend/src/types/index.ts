export interface CompanySettings {
  id: number;
  trade_name: string;
  tagline: string;
  logo_url: string;
  description: string;
  is_demo_data: boolean;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  rnt_notice: string;
  social_instagram: string;
  social_facebook: string;
  social_tiktok: string;
  social_youtube: string;
  booking_terms: string;
  hero_image_url: string;
  updated_at?: string;
}

export interface PaymentGatewayStatus {
  provider: string;
  environment: 'sandbox' | 'production' | 'unconfigured';
  checkout_configured: boolean;
  webhook_configured: boolean;
  supported_methods: string[];
}

export interface RegionInfo {
  id: string;
  slug: string;
  name: 'Caribe' | 'Andina' | 'Pacífica' | 'Amazonía' | 'Orinoquía';
  subtitle: string;
  description: string;
  climate: string;
  image_url: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  region: string;
  department: string;
  location: string;
  short_description: string;
  description: string;
  duration: string;
  price_cop: number | null;
  max_daily_capacity: number;
  attractions: string[];
  activities: string[];
  representative_gastronomy: string[];
  location_info: string;
  recommendations: string[];
  included_services: string[];
  highlights: string[];
  image_url: string;
  gallery_urls: string[];
  featured: boolean;
  active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ExperienceCategory =
  | 'Aventura'
  | 'Ecoturismo'
  | 'Turismo cultural'
  | 'Turismo gastronómico'
  | 'Turismo de playa'
  | 'Turismo histórico'
  | 'Turismo rural'
  | 'Turismo de naturaleza';

export interface Experience {
  id: string;
  slug: string;
  title: string;
  category: ExperienceCategory;
  region: string;
  destination_slug: string;
  destination_name: string;
  duration: string;
  difficulty: string;
  description: string;
  highlights: string[];
  image_url: string;
  featured: boolean;
  active: boolean;
}

export interface GastronomyDish {
  id: string;
  slug: string;
  name: string;
  region: string;
  origin: string;
  description: string;
  ingredients: string[];
  image_url: string;
  featured: boolean;
}

export interface Testimonial {
  id: string;
  author_name: string;
  origin_city: string;
  destination_name: string;
  rating: number;
  comment: string;
  approved: boolean;
  is_demo?: boolean;
}

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  vehicle_type: string;
  capacity: number;
  description: string;
  features: string[];
  included_services: string[];
  rate_cop: number | null;
  rate_unit: string;
  image_url: string;
  gallery_urls: string[];
  available: boolean;
  active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type BookingStatus = 'pendiente' | 'confirmada' | 'pagada' | 'cancelada';
export type PaymentStatus = 'pendiente' | 'aprobado' | 'rechazado' | 'expirado';

export interface Payment {
  id: string;
  booking_id: string;
  reference: string;
  provider: string;
  provider_environment: 'sandbox' | 'production' | 'unconfigured';
  provider_transaction_id: string | null;
  payment_method: string;
  amount_cop: number;
  amount_in_cents?: number;
  currency: string;
  status: PaymentStatus;
  verified_by_server: boolean;
  verified_at: string | null;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  destination_id: string | null;
  destination_name: string;
  vehicle_id: string | null;
  vehicle_name: string;
  travel_date: string;
  passengers: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  notes: string;
  destination_subtotal_cop: number;
  vehicle_subtotal_cop: number;
  total_amount_cop: number;
  status: BookingStatus;
  created_at: string;
  updated_at?: string;
  payments?: Payment[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'nuevo' | 'leido' | 'respondido';
  created_at: string;
}

export interface DashboardStats {
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  paid_bookings: number;
  cancelled_bookings: number;
  verified_revenue_cop: number;
  pending_revenue_cop: number;
  total_destinations: number;
  active_destinations: number;
  total_vehicles: number;
  available_vehicles: number;
  unread_messages: number;
}

export interface AdminUser {
  email: string;
  full_name: string;
  role: string;
}
