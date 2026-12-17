import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';
import {
  initialCompanySettings,
  initialDestinations,
  initialVehicles,
} from '../data/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_DB_PATH = path.resolve(__dirname, '../../data/local-db.json');

function ensureLocalDb() {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initialData = {
      company_settings: initialCompanySettings,
      destinations: initialDestinations,
      vehicles: initialVehicles,
      bookings: [],
      payments: [],
      contact_messages: [],
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initialData, null, 2), 'utf8');
    return initialData;
  }
  try {
    return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
  } catch {
    const resetData = {
      company_settings: initialCompanySettings,
      destinations: initialDestinations,
      vehicles: initialVehicles,
      bookings: [],
      payments: [],
      contact_messages: [],
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(resetData, null, 2), 'utf8');
    return resetData;
  }
}

function saveLocalDb(db) {
  const tmpPath = `${LOCAL_DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, LOCAL_DB_PATH);
}

const useSupabase = () => env.isSupabaseConfigured && Boolean(supabaseAdmin);

export const dataStore = {
  getMode() {
    return useSupabase() ? 'supabase' : 'local_demo';
  },

  // --- COMPANY SETTINGS ---
  async getCompanySettings() {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('company_settings')
        .select('*')
        .eq('id', 1)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return data || initialCompanySettings;
    }
    const db = ensureLocalDb();
    return db.company_settings;
  },

  async updateCompanySettings(payload) {
    const updated = {
      ...payload,
      id: 1,
      updated_at: new Date().toISOString(),
    };
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('company_settings')
        .upsert(updated, { onConflict: 'id' })
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    db.company_settings = { ...db.company_settings, ...updated };
    saveLocalDb(db);
    return db.company_settings;
  },

  // --- DESTINATIONS ---
  async listDestinations({ includeInactive = false } = {}) {
    if (useSupabase()) {
      let query = supabaseAdmin
        .from('destinations')
        .select('*')
        .order('featured', { ascending: false })
        .order('name', { ascending: true });
      if (!includeInactive) query = query.eq('active', true);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
    const db = ensureLocalDb();
    return db.destinations
      .filter((d) => includeInactive || d.active)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  },

  async getDestinationByIdOrSlug(idOrSlug) {
    if (useSupabase()) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
      const column = isUuid ? 'id' : 'slug';
      const { data, error } = await supabaseAdmin
        .from('destinations')
        .select('*')
        .eq(column, idOrSlug)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return db.destinations.find((d) => d.id === idOrSlug || d.slug === idOrSlug) || null;
  },

  async createDestination(payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('destinations')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const record = {
      id: `dest-${crypto.randomUUID().slice(0, 8)}`,
      ...payload,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.destinations.push(record);
    saveLocalDb(db);
    return record;
  },

  async updateDestination(id, payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('destinations')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const idx = db.destinations.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    db.destinations[idx] = {
      ...db.destinations[idx],
      ...payload,
      updated_at: new Date().toISOString(),
    };
    saveLocalDb(db);
    return db.destinations[idx];
  },

  async deleteDestination(id) {
    if (useSupabase()) {
      const { error } = await supabaseAdmin.from('destinations').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const db = ensureLocalDb();
    const before = db.destinations.length;
    db.destinations = db.destinations.filter((d) => d.id !== id);
    saveLocalDb(db);
    return db.destinations.length < before;
  },

  // --- VEHICLES ---
  async listVehicles({ includeInactive = false } = {}) {
    if (useSupabase()) {
      let query = supabaseAdmin
        .from('vehicles')
        .select('*')
        .order('capacity', { ascending: true });
      if (!includeInactive) query = query.eq('active', true);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
    const db = ensureLocalDb();
    return db.vehicles
      .filter((v) => includeInactive || v.active)
      .sort((a, b) => a.capacity - b.capacity);
  },

  async getVehicleById(id) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('vehicles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return db.vehicles.find((v) => v.id === id || v.slug === id) || null;
  },

  async createVehicle(payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('vehicles')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const record = {
      id: `veh-${crypto.randomUUID().slice(0, 8)}`,
      ...payload,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.vehicles.push(record);
    saveLocalDb(db);
    return record;
  },

  async updateVehicle(id, payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('vehicles')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const idx = db.vehicles.findIndex((v) => v.id === id);
    if (idx === -1) return null;
    db.vehicles[idx] = {
      ...db.vehicles[idx],
      ...payload,
      updated_at: new Date().toISOString(),
    };
    saveLocalDb(db);
    return db.vehicles[idx];
  },

  async deleteVehicle(id) {
    if (useSupabase()) {
      const { error } = await supabaseAdmin.from('vehicles').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const db = ensureLocalDb();
    const before = db.vehicles.length;
    db.vehicles = db.vehicles.filter((v) => v.id !== id);
    saveLocalDb(db);
    return db.vehicles.length < before;
  },

  // --- BOOKINGS ---
  async findBookingByIdempotencyKey(key) {
    if (!key) return null;
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .eq('idempotency_key', key)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return db.bookings.find((b) => b.idempotency_key === key) || null;
  },

  async findDuplicateActiveBooking({ customer_email, destination_id, travel_date }) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .ilike('customer_email', customer_email)
        .eq('destination_id', destination_id)
        .eq('travel_date', travel_date)
        .neq('status', 'cancelada')
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return (
      db.bookings.find(
        (b) =>
          b.customer_email.toLowerCase() === customer_email.toLowerCase() &&
          b.destination_id === destination_id &&
          b.travel_date === travel_date &&
          b.status !== 'cancelada'
      ) || null
    );
  },

  async getBookedPassengersForDestinationDate(destination_id, travel_date) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('passengers')
        .eq('destination_id', destination_id)
        .eq('travel_date', travel_date)
        .neq('status', 'cancelada');
      if (error) throw error;
      return (data || []).reduce((acc, row) => acc + Number(row.passengers || 0), 0);
    }
    const db = ensureLocalDb();
    return db.bookings
      .filter(
        (b) =>
          b.destination_id === destination_id &&
          b.travel_date === travel_date &&
          b.status !== 'cancelada'
      )
      .reduce((acc, row) => acc + Number(row.passengers || 0), 0);
  },

  async createBooking(payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const record = {
      id: crypto.randomUUID(),
      ...payload,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.bookings.unshift(record);
    saveLocalDb(db);
    return record;
  },

  async getBookingById(id) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return db.bookings.find((b) => b.id === id) || null;
  },

  async getBookingByCodeAndEmail(bookingCode, email) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .ilike('booking_code', bookingCode)
        .ilike('customer_email', email)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return (
      db.bookings.find(
        (b) =>
          b.booking_code.toLowerCase() === bookingCode.toLowerCase() &&
          b.customer_email.toLowerCase() === email.toLowerCase()
      ) || null
    );
  },

  async getBookingByCode(bookingCode) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .ilike('booking_code', bookingCode)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return (
      db.bookings.find((b) => b.booking_code.toLowerCase() === bookingCode.toLowerCase()) || null
    );
  },

  async listBookings() {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    const db = ensureLocalDb();
    return [...db.bookings].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async updateBookingStatus(id, status) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const idx = db.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    db.bookings[idx] = {
      ...db.bookings[idx],
      status,
      updated_at: new Date().toISOString(),
    };
    saveLocalDb(db);
    return db.bookings[idx];
  },

  // --- PAYMENTS ---
  async createPayment(payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('payments')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const record = {
      id: crypto.randomUUID(),
      ...payload,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.payments.unshift(record);
    saveLocalDb(db);
    return record;
  },

  async getPaymentsByBookingId(bookingId) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('payments')
        .select('*')
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    const db = ensureLocalDb();
    return db.payments
      .filter((p) => p.booking_id === bookingId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getPaymentByReference(reference) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('payments')
        .select('*')
        .eq('reference', reference)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    return db.payments.find((p) => p.reference === reference) || null;
  },

  async listPayments() {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    const db = ensureLocalDb();
    return [...db.payments].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async updatePayment(id, payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('payments')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const idx = db.payments.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    db.payments[idx] = {
      ...db.payments[idx],
      ...payload,
      updated_at: new Date().toISOString(),
    };
    saveLocalDb(db);
    return db.payments[idx];
  },

  // --- CONTACT MESSAGES ---
  async createContactMessage(payload) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('contact_messages')
        .insert(payload)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const record = {
      id: crypto.randomUUID(),
      ...payload,
      status: 'nuevo',
      created_at: new Date().toISOString(),
    };
    db.contact_messages.unshift(record);
    saveLocalDb(db);
    return record;
  },

  async listContactMessages() {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    }
    const db = ensureLocalDb();
    return [...db.contact_messages].sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async updateContactMessageStatus(id, status) {
    if (useSupabase()) {
      const { data, error } = await supabaseAdmin
        .from('contact_messages')
        .update({ status })
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data;
    }
    const db = ensureLocalDb();
    const idx = db.contact_messages.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    db.contact_messages[idx] = { ...db.contact_messages[idx], status };
    saveLocalDb(db);
    return db.contact_messages[idx];
  },
};
