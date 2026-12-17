import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Compass, X } from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import type { Destination } from '../types';
import { DestinationCard } from '../components/DestinationCard';

const regions = ['Todas', 'Caribe', 'Andina', 'Pacífica', 'Amazonía', 'Orinoquía'];

export const DestinationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [region, setRegion] = useState(searchParams.get('region') || 'Todas');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Destinos Turísticos de Colombia | 20 Destinos en 5 Regiones';
  }, []);

  useEffect(() => {
    const qReg = searchParams.get('region');
    const qText = searchParams.get('q');
    if (qReg && regions.includes(qReg)) setRegion(qReg);
    if (qText !== null) setSearch(qText);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    dataProvider
      .getDestinations({
        region: region === 'Todas' ? undefined : region,
        search: search.trim() || undefined,
      })
      .then((list) => {
        if (active) setDestinations(list);
      })
      .catch((err) => {
        if (active) setError(err.message || 'No fue posible cargar el catálogo de destinos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [region, search]);

  const handleRegionChange = (r: string) => {
    setRegion(r);
    const next = new URLSearchParams(searchParams);
    if (r === 'Todas') next.delete('region');
    else next.set('region', r);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setRegion('Todas');
    setSearch('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <Compass className="h-4 w-4" />
          Catálogo Nacional · 5 Regiones
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
          Destinos turísticos de Colombia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Busca por nombre de destino, departamento, región o actividades (senderismo, café,
          ballenas, buceo, historia).
        </p>
      </div>

      {/* Buscador y filtros */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar destino, departamento (Chocó, Bolívar, Meta) o actividad (rafting, ballenas)..."
            className="input-field pl-10 pr-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRegionChange(r)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                region === r
                  ? 'bg-selva-700 text-white'
                  : 'bg-arena text-slate-700 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>
          Mostrando <strong className="text-azul-800">{destinations.length}</strong> destinos
          {region !== 'Todas' ? ` en Región ${region}` : ' en toda Colombia'}
        </span>
        {(region !== 'Todas' || search) && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-semibold text-selva-700 hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-azul-800">
            No encontramos destinos con esos criterios
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Intenta buscar por otro departamento, actividad o selecciona todas las regiones.
          </p>
          <button type="button" onClick={clearFilters} className="btn-outline mt-4">
            Ver todos los destinos
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
};
