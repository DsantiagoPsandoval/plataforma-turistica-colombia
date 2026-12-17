import { Router } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { env } from '../config/env.js';
import { supabaseAdmin, supabasePublic } from '../config/supabase.js';
import { dataStore } from '../services/dataStore.js';
import { requireAdminAuth, signLocalAdminToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  companySettingsSchema,
  destinationSchema,
  updateBookingStatusSchema,
  vehicleSchema,
} from '../utils/validators.js';
import {
  sanitizeEmail,
  sanitizePhone,
  sanitizeStringArray,
  sanitizeText,
  toSlug,
} from '../utils/sanitize.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Formato de imagen no soportado. Usa JPG, PNG o WEBP.'), { statusCode: 400 }));
    }
  },
});

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email('Correo electrónico inválido'),
  password: z.string().min(6, 'Contraseña requerida'),
});

function timingSafeCompare(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const email = sanitizeEmail(parsed.email);

    if (env.isSupabaseConfigured && supabasePublic && supabaseAdmin) {
      const { data, error } = await supabasePublic.auth.signInWithPassword({
        email,
        password: parsed.password,
      });

      if (error || !data?.session || !data?.user) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
      }

      const { data: adminRecord } = await supabaseAdmin
        .from('admin_users')
        .select('user_id, email, full_name, role')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (!adminRecord) {
        return res.status(403).json({
          error: 'Tu usuario no está autorizado como administrador en admin_users.',
        });
      }

      return res.json({
        token: data.session.access_token,
        user: adminRecord,
        auth_mode: 'supabase',
      });
    }

    if (!env.allowLocalDemo) {
      return res.status(503).json({
        error: 'Supabase Auth no está configurado en el servidor.',
      });
    }

    if (!env.localAdminEmail || !env.localAdminPassword || !env.localJwtSecret) {
      return res.status(503).json({
        error:
          'Modo local sin credenciales configuradas. Define LOCAL_ADMIN_EMAIL, LOCAL_ADMIN_PASSWORD y LOCAL_JWT_SECRET en backend/.env.',
      });
    }

    const emailMatch = timingSafeCompare(email, env.localAdminEmail.toLowerCase());
    const passMatch = timingSafeCompare(parsed.password, env.localAdminPassword);

    if (!emailMatch || !passMatch) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
    }

    const token = signLocalAdminToken(email);
    return res.json({
      token,
      user: {
        email,
        full_name: 'Administrador (Modo Local)',
        role: 'admin',
      },
      auth_mode: 'local_demo',
    });
  } catch (err) {
    next(err);
  }
});

// --- TODAS LAS RUTAS SIGUIENTES REQUIEREN AUTENTICACIÓN ADMINISTRATIVA ---
router.use(requireAdminAuth);

router.get('/me', (req, res) => {
  res.json({
    user: req.adminUser,
    database_mode: dataStore.getMode(),
  });
});

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [bookings, payments, destinations, vehicles, messages] = await Promise.all([
      dataStore.listBookings(),
      dataStore.listPayments(),
      dataStore.listDestinations({ includeInactive: true }),
      dataStore.listVehicles({ includeInactive: true }),
      dataStore.listContactMessages(),
    ]);

    const verifiedRevenueCop = payments
      .filter((p) => p.status === 'aprobado' && p.verified_by_server)
      .reduce((sum, p) => sum + Number(p.amount_cop || 0), 0);

    const pendingRevenueCop = bookings
      .filter((b) => b.status === 'pendiente' || b.status === 'confirmada')
      .reduce((sum, b) => sum + Number(b.total_amount_cop || 0), 0);

    res.json({
      stats: {
        total_bookings: bookings.length,
        pending_bookings: bookings.filter((b) => b.status === 'pendiente').length,
        confirmed_bookings: bookings.filter((b) => b.status === 'confirmada').length,
        paid_bookings: bookings.filter((b) => b.status === 'pagada').length,
        cancelled_bookings: bookings.filter((b) => b.status === 'cancelada').length,
        verified_revenue_cop: verifiedRevenueCop,
        pending_revenue_cop: pendingRevenueCop,
        total_destinations: destinations.length,
        active_destinations: destinations.filter((d) => d.active).length,
        total_vehicles: vehicles.length,
        available_vehicles: vehicles.filter((v) => v.active && v.available).length,
        unread_messages: messages.filter((m) => m.status === 'nuevo').length,
      },
      recent_bookings: bookings.slice(0, 6),
      database_mode: dataStore.getMode(),
    });
  } catch (err) {
    next(err);
  }
});

// --- RESERVAS Y PAGOS ---
router.get('/bookings', async (_req, res, next) => {
  try {
    const [bookings, payments] = await Promise.all([
      dataStore.listBookings(),
      dataStore.listPayments(),
    ]);
    const paymentsByBooking = new Map();
    for (const p of payments) {
      const list = paymentsByBooking.get(p.booking_id) || [];
      list.push(p);
      paymentsByBooking.set(p.booking_id, list);
    }

    const enriched = bookings.map((b) => ({
      ...b,
      payments: paymentsByBooking.get(b.id) || [],
    }));

    res.json({ bookings: enriched });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:id/status', async (req, res, next) => {
  try {
    const parsed = updateBookingStatusSchema.parse(req.body);
    const updated = await dataStore.updateBookingStatus(req.params.id, parsed.status);
    if (!updated) {
      return res.status(404).json({ error: 'Reserva no encontrada.' });
    }
    res.json({ booking: updated });
  } catch (err) {
    next(err);
  }
});

router.get('/payments', async (_req, res, next) => {
  try {
    const payments = await dataStore.listPayments();
    res.json({ payments });
  } catch (err) {
    next(err);
  }
});

// --- DESTINOS ---
router.get('/destinations', async (_req, res, next) => {
  try {
    const destinations = await dataStore.listDestinations({ includeInactive: true });
    res.json({ destinations });
  } catch (err) {
    next(err);
  }
});

router.post('/destinations', async (req, res, next) => {
  try {
    const parsed = destinationSchema.parse(req.body);
    const slug = parsed.slug ? toSlug(parsed.slug) : toSlug(parsed.name);
    const created = await dataStore.createDestination({
      name: sanitizeText(parsed.name, 140),
      slug: `${slug || 'destino'}-${crypto.randomBytes(2).toString('hex')}`,
      region: sanitizeText(parsed.region, 80),
      location: sanitizeText(parsed.location, 140),
      short_description: sanitizeText(parsed.short_description, 300),
      description: sanitizeText(parsed.description, 3000),
      duration: sanitizeText(parsed.duration, 80),
      price_cop: parsed.price_cop === null ? null : Number(parsed.price_cop),
      max_daily_capacity: Number(parsed.max_daily_capacity || 30),
      included_services: sanitizeStringArray(parsed.included_services),
      highlights: sanitizeStringArray(parsed.highlights),
      image_url: sanitizeText(parsed.image_url, 1000),
      gallery_urls: sanitizeStringArray(parsed.gallery_urls, 10, 1000),
      featured: Boolean(parsed.featured),
      active: Boolean(parsed.active),
    });
    res.status(201).json({ destination: created });
  } catch (err) {
    next(err);
  }
});

router.put('/destinations/:id', async (req, res, next) => {
  try {
    const parsed = destinationSchema.parse(req.body);
    const updated = await dataStore.updateDestination(req.params.id, {
      name: sanitizeText(parsed.name, 140),
      region: sanitizeText(parsed.region, 80),
      location: sanitizeText(parsed.location, 140),
      short_description: sanitizeText(parsed.short_description, 300),
      description: sanitizeText(parsed.description, 3000),
      duration: sanitizeText(parsed.duration, 80),
      price_cop: parsed.price_cop === null ? null : Number(parsed.price_cop),
      max_daily_capacity: Number(parsed.max_daily_capacity || 30),
      included_services: sanitizeStringArray(parsed.included_services),
      highlights: sanitizeStringArray(parsed.highlights),
      image_url: sanitizeText(parsed.image_url, 1000),
      gallery_urls: sanitizeStringArray(parsed.gallery_urls, 10, 1000),
      featured: Boolean(parsed.featured),
      active: Boolean(parsed.active),
    });
    if (!updated) {
      return res.status(404).json({ error: 'Destino no encontrado.' });
    }
    res.json({ destination: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/destinations/:id', async (req, res, next) => {
  try {
    const deleted = await dataStore.deleteDestination(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Destino no encontrado.' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// --- VEHÍCULOS ---
router.get('/vehicles', async (_req, res, next) => {
  try {
    const vehicles = await dataStore.listVehicles({ includeInactive: true });
    res.json({ vehicles });
  } catch (err) {
    next(err);
  }
});

router.post('/vehicles', async (req, res, next) => {
  try {
    const parsed = vehicleSchema.parse(req.body);
    const slug = parsed.slug ? toSlug(parsed.slug) : toSlug(parsed.name);
    const created = await dataStore.createVehicle({
      name: sanitizeText(parsed.name, 140),
      slug: `${slug || 'vehiculo'}-${crypto.randomBytes(2).toString('hex')}`,
      vehicle_type: sanitizeText(parsed.vehicle_type, 80),
      capacity: Number(parsed.capacity),
      description: sanitizeText(parsed.description, 2000),
      features: sanitizeStringArray(parsed.features),
      included_services: sanitizeStringArray(parsed.included_services),
      rate_cop: parsed.rate_cop === null ? null : Number(parsed.rate_cop),
      rate_unit: sanitizeText(parsed.rate_unit || 'por recorrido', 60),
      image_url: sanitizeText(parsed.image_url, 1000),
      gallery_urls: sanitizeStringArray(parsed.gallery_urls, 10, 1000),
      available: Boolean(parsed.available),
      active: Boolean(parsed.active),
    });
    res.status(201).json({ vehicle: created });
  } catch (err) {
    next(err);
  }
});

router.put('/vehicles/:id', async (req, res, next) => {
  try {
    const parsed = vehicleSchema.parse(req.body);
    const updated = await dataStore.updateVehicle(req.params.id, {
      name: sanitizeText(parsed.name, 140),
      vehicle_type: sanitizeText(parsed.vehicle_type, 80),
      capacity: Number(parsed.capacity),
      description: sanitizeText(parsed.description, 2000),
      features: sanitizeStringArray(parsed.features),
      included_services: sanitizeStringArray(parsed.included_services),
      rate_cop: parsed.rate_cop === null ? null : Number(parsed.rate_cop),
      rate_unit: sanitizeText(parsed.rate_unit || 'por recorrido', 60),
      image_url: sanitizeText(parsed.image_url, 1000),
      gallery_urls: sanitizeStringArray(parsed.gallery_urls, 10, 1000),
      available: Boolean(parsed.available),
      active: Boolean(parsed.active),
    });
    if (!updated) {
      return res.status(404).json({ error: 'Vehículo no encontrado.' });
    }
    res.json({ vehicle: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/vehicles/:id', async (req, res, next) => {
  try {
    const deleted = await dataStore.deleteVehicle(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Vehículo no encontrado.' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// --- CONFIGURACIÓN DE EMPRESA ---
router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await dataStore.getCompanySettings();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const parsed = companySettingsSchema.parse(req.body);
    const updated = await dataStore.updateCompanySettings({
      trade_name: sanitizeText(parsed.trade_name, 140),
      tagline: sanitizeText(parsed.tagline, 240),
      logo_url: sanitizeText(parsed.logo_url || '', 1000),
      description: sanitizeText(parsed.description, 2000),
      is_demo_data: parsed.is_demo_data ?? false,
      phone: sanitizePhone(parsed.phone),
      whatsapp: sanitizeText(parsed.whatsapp, 25).replace(/[^\d]/g, ''),
      email: sanitizeEmail(parsed.email),
      address: sanitizeText(parsed.address, 240),
      city: sanitizeText(parsed.city, 120),
      rnt_notice: sanitizeText(parsed.rnt_notice || '', 400),
      social_instagram: sanitizeText(parsed.social_instagram || '', 500),
      social_facebook: sanitizeText(parsed.social_facebook || '', 500),
      social_tiktok: sanitizeText(parsed.social_tiktok || '', 500),
      social_youtube: sanitizeText(parsed.social_youtube || '', 500),
      booking_terms: sanitizeText(parsed.booking_terms, 3000),
      hero_image_url: sanitizeText(parsed.hero_image_url, 1000),
    });
    res.json({ settings: updated });
  } catch (err) {
    next(err);
  }
});

// --- MENSAJES DE CONTACTO ---
router.get('/messages', async (_req, res, next) => {
  try {
    const messages = await dataStore.listContactMessages();
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.patch('/messages/:id', async (req, res, next) => {
  try {
    const statusSchema = z.object({ status: z.enum(['nuevo', 'leido', 'respondido']) });
    const parsed = statusSchema.parse(req.body);
    const updated = await dataStore.updateContactMessageStatus(req.params.id, parsed.status);
    if (!updated) {
      return res.status(404).json({ error: 'Mensaje no encontrado.' });
    }
    res.json({ message: updated });
  } catch (err) {
    next(err);
  }
});

// --- SUBIDA DE FOTOGRAFÍAS (Supabase Storage o local uploads) ---
router.post('/upload', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo de imagen.' });
    }

    const extMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
    };
    const ext = extMap[req.file.mimetype] || 'jpg';
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;

    if (env.isSupabaseConfigured && supabaseAdmin) {
      const storagePath = `media/${fileName}`;
      const { error } = await supabaseAdmin.storage
        .from(env.supabaseStorageBucket)
        .upload(storagePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });
      if (error) throw error;

      const { data: publicData } = supabaseAdmin.storage
        .from(env.supabaseStorageBucket)
        .getPublicUrl(storagePath);

      return res.status(201).json({
        url: publicData.publicUrl,
        storage: 'supabase',
      });
    }

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const localPath = path.join(UPLOADS_DIR, fileName);
    fs.writeFileSync(localPath, req.file.buffer);

    return res.status(201).json({
      url: `${env.backendPublicUrl.replace(/\/$/, '')}/uploads/${fileName}`,
      storage: 'local',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
