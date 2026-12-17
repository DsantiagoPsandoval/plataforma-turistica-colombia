import { z } from 'zod';

const futureOrTodayDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato AAAA-MM-DD')
  .refine((val) => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    return val >= todayStr;
  }, 'La fecha del viaje no puede ser anterior al día de hoy');

export const createBookingSchema = z.object({
  destination_id: z.string().min(1, 'Selecciona un destino turístico'),
  vehicle_id: z.string().min(1, 'Selecciona un tipo de vehículo'),
  travel_date: futureOrTodayDate,
  passengers: z.coerce
    .number()
    .int('La cantidad de pasajeros debe ser un número entero')
    .min(1, 'Debe haber al menos 1 pasajero')
    .max(80, 'Máximo 80 pasajeros por reserva'),
  customer_name: z
    .string()
    .trim()
    .min(3, 'Ingresa tu nombre completo (mínimo 3 caracteres)')
    .max(120, 'El nombre es demasiado largo'),
  customer_phone: z
    .string()
    .trim()
    .min(7, 'Ingresa un número telefónico válido')
    .max(25, 'Número telefónico demasiado largo'),
  customer_email: z
    .string()
    .trim()
    .email('Ingresa un correo electrónico válido')
    .max(254),
  notes: z.string().max(1000).optional().default(''),
  idempotency_key: z.string().max(120).optional(),
});

export const lookupBookingSchema = z.object({
  booking_code: z.string().trim().min(4, 'Ingresa el código de reserva').max(40),
  customer_email: z.string().trim().email('Ingresa el correo electrónico usado en la reserva'),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Ingresa tu nombre').max(120),
  email: z.string().trim().email('Correo electrónico inválido').max(254),
  phone: z.string().trim().max(25).optional().default(''),
  subject: z.string().trim().min(3, 'Ingresa un asunto').max(160),
  message: z.string().trim().min(10, 'Escribe un mensaje de al menos 10 caracteres').max(2000),
});

export const destinationSchema = z.object({
  name: z.string().trim().min(2, 'Nombre requerido').max(140),
  slug: z.string().trim().max(160).optional(),
  region: z.string().trim().min(2, 'Región requerida').max(80),
  location: z.string().trim().min(2, 'Ubicación requerida').max(140),
  short_description: z.string().trim().min(10, 'Resumen requerido').max(300),
  description: z.string().trim().min(20, 'Descripción requerida').max(3000),
  duration: z.string().trim().min(2, 'Duración requerida').max(80),
  price_cop: z.union([z.coerce.number().min(0), z.null()]).optional().default(null),
  max_daily_capacity: z.coerce.number().int().min(1).max(500).optional().default(30),
  included_services: z.array(z.string()).optional().default([]),
  highlights: z.array(z.string()).optional().default([]),
  image_url: z.string().trim().min(5, 'URL de fotografía requerida').max(1000),
  gallery_urls: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
});

export const vehicleSchema = z.object({
  name: z.string().trim().min(2, 'Nombre requerido').max(140),
  slug: z.string().trim().max(160).optional(),
  vehicle_type: z.string().trim().min(2, 'Tipo de vehículo requerido').max(80),
  capacity: z.coerce.number().int().min(1).max(80),
  description: z.string().trim().min(10, 'Descripción requerida').max(2000),
  features: z.array(z.string()).optional().default([]),
  included_services: z.array(z.string()).optional().default([]),
  rate_cop: z.union([z.coerce.number().min(0), z.null()]).optional().default(null),
  rate_unit: z.string().trim().max(60).optional().default('por recorrido'),
  image_url: z.string().trim().min(5, 'Fotografía requerida').max(1000),
  gallery_urls: z.array(z.string()).optional().default([]),
  available: z.boolean().optional().default(true),
  active: z.boolean().optional().default(true),
});

export const companySettingsSchema = z.object({
  trade_name: z.string().trim().min(2).max(140),
  tagline: z.string().trim().min(2).max(240),
  logo_url: z.string().trim().max(1000).optional().default(''),
  description: z.string().trim().min(10).max(2000),
  is_demo_data: z.boolean().optional(),
  phone: z.string().trim().min(5).max(40),
  whatsapp: z.string().trim().min(7).max(25),
  email: z.string().trim().email().max(254),
  address: z.string().trim().min(3).max(240),
  city: z.string().trim().min(2).max(120),
  rnt_notice: z.string().trim().max(400).optional().default(''),
  social_instagram: z.string().trim().max(500).optional().default(''),
  social_facebook: z.string().trim().max(500).optional().default(''),
  social_tiktok: z.string().trim().max(500).optional().default(''),
  social_youtube: z.string().trim().max(500).optional().default(''),
  booking_terms: z.string().trim().min(10).max(3000),
  hero_image_url: z.string().trim().min(5).max(1000),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['pendiente', 'confirmada', 'pagada', 'cancelada']),
});
