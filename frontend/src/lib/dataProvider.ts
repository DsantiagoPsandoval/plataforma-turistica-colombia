import { api } from './api';
import { isSupabaseFrontendConfigured, supabaseClient } from './supabase';
import {
  COLOMBIA_DESTINATIONS,
  COLOMBIA_EXPERIENCES,
  COLOMBIA_GASTRONOMY,
  COLOMBIA_REGIONS,
  COLOMBIA_TESTIMONIALS,
  COLOMBIA_VEHICLES,
} from '../data/colombiaCatalog';
import type {
  Destination,
  Experience,
  GastronomyDish,
  RegionInfo,
  Testimonial,
  Vehicle,
} from '../types';

function normalizeDestination(d: any): Destination {
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    region: d.region || 'Andina',
    department: d.department || d.location || '',
    location: d.location || d.department || '',
    short_description: d.short_description || '',
    description: d.description || '',
    duration: d.duration || '2 días / 1 noche',
    price_cop: d.price_cop ?? null,
    max_daily_capacity: Number(d.max_daily_capacity || 30),
    attractions: Array.isArray(d.attractions) ? d.attractions : d.highlights || [],
    activities: Array.isArray(d.activities) ? d.activities : d.included_services || [],
    representative_gastronomy: Array.isArray(d.representative_gastronomy)
      ? d.representative_gastronomy
      : [],
    location_info: d.location_info || d.location || '',
    recommendations: Array.isArray(d.recommendations) ? d.recommendations : [],
    included_services: Array.isArray(d.included_services) ? d.included_services : [],
    highlights: Array.isArray(d.highlights) ? d.highlights : [],
    image_url: d.image_url,
    gallery_urls: Array.isArray(d.gallery_urls) && d.gallery_urls.length > 0 ? d.gallery_urls : [d.image_url],
    featured: Boolean(d.featured),
    active: d.active !== false,
    created_at: d.created_at,
    updated_at: d.updated_at,
  };
}

function filterDestinations(
  items: Destination[],
  params?: { region?: string; search?: string; featured?: boolean; activity?: string }
): Destination[] {
  let result = [...items];
  if (params?.region && params.region !== 'Todas') {
    result = result.filter((d) => d.region.toLowerCase() === params.region!.toLowerCase());
  }
  if (params?.featured) {
    result = result.filter((d) => d.featured);
  }
  if (params?.activity && params.activity !== 'Todas') {
    const act = params.activity.toLowerCase();
    result = result.filter((d) =>
      d.activities.some((a) => a.toLowerCase().includes(act)) ||
      d.description.toLowerCase().includes(act)
    );
  }
  if (params?.search) {
    const q = params.search.trim().toLowerCase();
    result = result.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q) ||
        d.short_description.toLowerCase().includes(q) ||
        d.activities.some((a) => a.toLowerCase().includes(q)) ||
        d.attractions.some((a) => a.toLowerCase().includes(q))
    );
  }
  return result;
}

export const dataProvider = {
  getSourceLabel(): 'Supabase' | 'API Backend' | 'Catálogo Estático' {
    if (isSupabaseFrontendConfigured) return 'Supabase';
    if (import.meta.env.VITE_API_URL) return 'API Backend';
    return 'Catálogo Estático';
  },

  async getRegions(): Promise<RegionInfo[]> {
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from('regions').select('*').order('name');
      if (!error && data && data.length > 0) return data as RegionInfo[];
    }
    return COLOMBIA_REGIONS;
  },

  async getDestinations(params?: {
    region?: string;
    search?: string;
    featured?: boolean;
    activity?: string;
  }): Promise<Destination[]> {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('destinations')
        .select('*')
        .eq('active', true)
        .order('featured', { ascending: false })
        .order('name');
      if (!error && data && data.length > 0) {
        return filterDestinations(data.map(normalizeDestination), params);
      }
    }

    try {
      const res = await api.getDestinations();
      if (res.destinations && res.destinations.length >= 15) {
        return filterDestinations(res.destinations.map(normalizeDestination), params);
      }
    } catch {
      // Fallback silencioso para GitHub Pages (alojamiento estático)
    }

    return filterDestinations(COLOMBIA_DESTINATIONS, params);
  },

  async getDestinationBySlug(slug: string): Promise<Destination | null> {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('destinations')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (!error && data) return normalizeDestination(data);
    }

    const foundLocal = COLOMBIA_DESTINATIONS.find((d) => d.slug === slug || d.id === slug);
    if (foundLocal) return foundLocal;

    try {
      const res = await api.getDestination(slug);
      if (res.destination) return normalizeDestination(res.destination);
    } catch {
      // No encontrado
    }
    return null;
  },

  async getExperiences(params?: {
    category?: string;
    region?: string;
    destination?: string;
    featured?: boolean;
  }): Promise<Experience[]> {
    let items: Experience[] = COLOMBIA_EXPERIENCES;
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('experiences')
        .select('*')
        .eq('active', true);
      if (!error && data && data.length > 0) {
        items = data as Experience[];
      }
    }

    return items.filter((e) => {
      if (params?.featured && !e.featured) return false;
      if (params?.category && params.category !== 'Todas' && e.category !== params.category) {
        return false;
      }
      if (params?.region && params.region !== 'Todas' && e.region !== params.region) {
        return false;
      }
      if (
        params?.destination &&
        params.destination !== 'Todos' &&
        e.destination_name.toLowerCase() !== params.destination.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  },

  async getGastronomy(region?: string): Promise<GastronomyDish[]> {
    let items: GastronomyDish[] = COLOMBIA_GASTRONOMY;
    if (supabaseClient) {
      const { data, error } = await supabaseClient.from('gastronomy').select('*').order('name');
      if (!error && data && data.length > 0) {
        items = data as GastronomyDish[];
      }
    }
    if (region && region !== 'Todas') {
      return items.filter((g) => g.region.toLowerCase() === region.toLowerCase());
    }
    return items;
  },

  async getTestimonials(): Promise<Testimonial[]> {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('testimonials')
        .select('*')
        .eq('approved', true)
        .order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Testimonial[];
      }
    }
    return COLOMBIA_TESTIMONIALS;
  },

  async getVehicles(params?: { minCapacity?: number; available?: boolean }): Promise<Vehicle[]> {
    let items: Vehicle[] = COLOMBIA_VEHICLES;
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('vehicles')
        .select('*')
        .eq('active', true)
        .order('capacity');
      if (!error && data && data.length > 0) {
        items = data as Vehicle[];
      }
    } else {
      try {
        const res = await api.getVehicles(params);
        if (res.vehicles && res.vehicles.length > 0) return res.vehicles;
      } catch {
        // Fallback estático
      }
    }

    return items.filter((v) => {
      if (params?.available && !v.available) return false;
      if (params?.minCapacity && v.capacity < params.minCapacity) return false;
      return true;
    });
  },

  async submitContactMessage(payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }): Promise<{ ok: boolean; message: string }> {
    if (supabaseClient) {
      const { error } = await supabaseClient.from('contact_messages').insert([payload]);
      if (error) throw new Error(error.message);
      return {
        ok: true,
        message: 'Mensaje enviado y guardado en Supabase correctamente. Te responderemos pronto.',
      };
    }

    try {
      const res = await api.sendContactMessage(payload);
      return { ok: true, message: res.message };
    } catch {
      throw new Error(
        'Para enviar mensajes desde GitHub Pages configura las variables VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (o conecta tu backend externo). También puedes escribirnos directamente por WhatsApp.'
      );
    }
  },
};
