import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Sparkles,
  CalendarCheck,
  MessageCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Destination } from '../types';
import { formatCOP } from '../lib/formatters';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { company } = useCompany();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    let active = true;
    api
      .getDestination(slug)
      .then((res) => {
        if (active) setDestination(res.destination);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Destino no encontrado');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Destino no encontrado</h1>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
        <Link to="/destinos" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, deseo recibir información detallada del recorrido a ${destination.name} (${destination.duration}).`
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/destinos"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-selva-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Todos los destinos
      </Link>

      <div className="mt-5 overflow-hidden rounded-3xl bg-slate-900 shadow-elevated">
        <div className="relative h-72 sm:h-96">
          <img
            src={destination.image_url}
            alt={destination.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <span className="rounded-full bg-sol-500 px-3 py-1 text-xs font-bold text-slate-950">
              Región {destination.region}
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
              {destination.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-sol-400" />
                {destination.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-sol-400" />
                {destination.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-sol-400" />
                Cupo diario: {destination.max_daily_capacity} viajeros
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="card-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Descripción del recorrido
            </h2>
            <p className="mt-4 leading-relaxed text-slate-700">{destination.description}</p>

            {destination.highlights?.length > 0 && (
              <div className="mt-6">
                <h3 className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-wider text-selva-800">
                  <Sparkles className="h-4 w-4" />
                  Imperdibles del destino
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {destination.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-xl bg-selva-50 px-3.5 py-2 text-xs font-semibold text-selva-900"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="card-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Servicios incluidos
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {destination.included_services.map((srv) => (
                <li key={srv} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-selva-600" />
                  <span>{srv}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card-surface sticky top-24 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Tarifa base por persona
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold text-selva-800">
              {formatCOP(destination.price_cop)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              El valor total se calcula al elegir pasajeros y vehículo en el formulario de reserva.
            </p>

            <div className="mt-6 space-y-3">
              <Link
                to={`/reservar?destino=${encodeURIComponent(destination.id)}`}
                className="btn-primary w-full py-3.5"
              >
                <CalendarCheck className="h-4 w-4" />
                Reservar este destino
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar por WhatsApp
              </a>
            </div>

            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              <strong className="block text-slate-800">Condiciones generales:</strong>
              {company.booking_terms}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
