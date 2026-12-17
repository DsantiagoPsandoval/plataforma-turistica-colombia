import React, { useEffect, useState } from 'react';
import { Bus, Users, ShieldCheck } from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import type { Vehicle } from '../types';
import { VehicleCard } from '../components/VehicleCard';

export const VehiclesPage: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    dataProvider
      .getVehicles({
        minCapacity: minCapacity > 0 ? minCapacity : undefined,
        available: onlyAvailable ? true : undefined,
      })
      .then((list) => {
        if (active) setVehicles(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [minCapacity, onlyAvailable]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <Bus className="h-4 w-4" />
          Transporte turístico especial
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Nuestra flota de vehículos disponibles
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Desde camionetas 4x4 ejecutivas hasta buses Gran Turismo de 40 pasajeros. Todos nuestros
          vehículos operan con conductores certificados, SOAT y pólizas vigentes.
        </p>
      </div>

      {/* Filtros */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Users className="h-4 w-4 text-selva-700" />
            Capacidad mínima:
          </span>
          {[
            { label: 'Todos', val: 0 },
            { label: '4+ pax', val: 4 },
            { label: '10+ pax', val: 10 },
            { label: '15+ pax', val: 15 },
            { label: '25+ pax', val: 25 },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinCapacity(opt.val)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                minCapacity === opt.val
                  ? 'bg-selva-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-selva-800 focus:ring-selva-700"
          />
          Mostrar solo disponibles
        </label>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-800">
            No hay vehículos que coincidan con ese filtro
          </p>
          <button
            type="button"
            onClick={() => {
              setMinCapacity(0);
              setOnlyAvailable(false);
            }}
            className="btn-outline mt-4"
          >
            Ver toda la flota
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      )}

      <div className="mt-12 rounded-2xl border border-selva-200 bg-selva-50 p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-selva-800" />
          <div>
            <h2 className="font-sans text-sm font-bold text-selva-900">
              Garantía de transporte turístico especial
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-selva-800/90">
              Cada servicio incluye conductor profesional, documentación legal al día, pólizas de
              pasajeros y seguimiento en ruta. ¿Necesitas varios vehículos o un traslado aeropuerto
              privado? Escríbenos por WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
