import React, { useEffect, useState } from 'react';
import { Search, Compass } from 'lucide-react';
import { api } from '../lib/api';
import type { Destination } from '../types';
import { DestinationCard } from '../components/DestinationCard';

const regions = ['Todas', 'Caribe', 'Andina', 'Insular', 'Pacífica', 'Orinoquía', 'Amazonía'];

export const DestinationsPage: React.FC = () => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [region, setRegion] = useState('Todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDestinations({
        region: region === 'Todas' ? undefined : region,
        search: search.trim() || undefined,
      })
      .then((res) => {
        if (active) setDestinations(res.destinations);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [region, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <Compass className="h-4 w-4" />
          Catálogo de destinos
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Explora los mejores destinos de Colombia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Recorridos organizados con transporte turístico seguro, tarifas transparentes en pesos
          colombianos (COP) y acompañamiento constante.
        </p>
      </div>

      {/* Filtros */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar Cartagena, Tayrona, Eje Cafetero, Guatapé..."
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                region === r
                  ? 'bg-selva-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-800">
            No encontramos destinos con esos filtros
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Prueba cambiando la región o limpiando el término de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setRegion('Todas');
              setSearch('');
            }}
            className="btn-outline mt-4"
          >
            Mostrar todos los destinos
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
};
