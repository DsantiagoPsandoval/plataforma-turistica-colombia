import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ArrowRight, MessageCircle } from 'lucide-react';
import type { Destination } from '../types';
import { formatCOP } from '../lib/formatters';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const DestinationCard: React.FC<{ destination: Destination }> = ({ destination }) => {
  const { company } = useCompany();

  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, quiero consultar información y precios del destino ${destination.name} (${destination.duration}).`
  );

  return (
    <article className="card-surface group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-elevated">
      <div className="relative h-56 overflow-hidden bg-slate-200">
        <img
          src={destination.image_url}
          alt={destination.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-selva-800 shadow-sm">
            {destination.region}
          </span>
          {destination.featured && (
            <span className="rounded-full bg-sol-500 px-2.5 py-1 text-xs font-bold text-slate-950 shadow-sm">
              Destacado
            </span>
          )}
        </div>
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
          <div>
            <h3 className="font-display text-xl font-bold leading-snug">{destination.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-200">
              <MapPin className="h-3.5 w-3.5 text-sol-400" />
              {destination.location}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <Clock className="h-3.5 w-3.5 text-selva-700" />
            {destination.duration}
          </span>
          <span className="text-right">
            <span className="block text-[11px] text-slate-500">Desde / persona</span>
            <strong className="text-base font-extrabold text-selva-800">
              {formatCOP(destination.price_cop)}
            </strong>
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {destination.short_description}
        </p>

        {destination.included_services?.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
            {destination.included_services.slice(0, 3).map((srv) => (
              <li key={srv} className="flex items-start gap-2 text-xs text-slate-600">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-selva-600" />
                <span>{srv}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Link
            to={`/reservar?destino=${encodeURIComponent(destination.id)}`}
            className="btn-primary flex-1 py-2.5 text-xs"
          >
            Reservar
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to={`/destinos/${destination.slug}`}
            className="btn-outline px-3.5 py-2.5 text-xs"
          >
            Detalles
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Consultar por WhatsApp"
            className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-700 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
};
