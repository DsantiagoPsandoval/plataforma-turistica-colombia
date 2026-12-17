import React from 'react';
import { Link } from 'react-router-dom';
import { Users, CheckCircle2, Shield, MessageCircle, CalendarCheck } from 'lucide-react';
import type { Vehicle } from '../types';
import { formatCOP } from '../lib/formatters';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const VehicleCard: React.FC<{ vehicle: Vehicle }> = ({ vehicle }) => {
  const { company } = useCompany();

  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, quiero cotizar el vehículo ${vehicle.name} (capacidad ${vehicle.capacity} pasajeros).`
  );

  return (
    <article className="card-surface flex flex-col overflow-hidden hover:shadow-elevated">
      <div className="relative h-52 overflow-hidden bg-slate-200">
        <img
          src={vehicle.image_url}
          alt={vehicle.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
            {vehicle.vehicle_type}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              vehicle.available
                ? 'bg-emerald-500 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            {vehicle.available ? 'Disponible' : 'No disponible'}
          </span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-extrabold text-selva-800 shadow-sm">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            Hasta {vehicle.capacity} pasajeros
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-slate-900">{vehicle.name}</h3>
          <div className="text-right shrink-0">
            <span className="block text-[11px] text-slate-500">{vehicle.rate_unit}</span>
            <strong className="text-base font-extrabold text-selva-800">
              {formatCOP(vehicle.rate_cop)}
            </strong>
          </div>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{vehicle.description}</p>

        {vehicle.features?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {vehicle.features.map((feat) => (
              <span
                key={feat}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
              >
                {feat}
              </span>
            ))}
          </div>
        )}

        {vehicle.included_services?.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
            {vehicle.included_services.map((srv) => (
              <li key={srv} className="flex items-start gap-2 text-xs text-slate-600">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-selva-600" />
                <span>{srv}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          {vehicle.available ? (
            <Link
              to={`/reservar?vehiculo=${encodeURIComponent(vehicle.id)}`}
              className="btn-primary flex-1 py-2.5 text-xs"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Seleccionar vehículo
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="btn-outline flex-1 cursor-not-allowed py-2.5 text-xs opacity-60"
            >
              <Shield className="h-3.5 w-3.5" />
              Temporalmente no disponible
            </button>
          )}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            Cotizar
          </a>
        </div>
      </div>
    </article>
  );
};
