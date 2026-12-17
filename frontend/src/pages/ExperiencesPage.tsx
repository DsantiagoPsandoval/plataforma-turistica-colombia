import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Clock, MapPin, ArrowRight } from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import type { Experience } from '../types';

const categories = [
  'Todas',
  'Aventura',
  'Ecoturismo',
  'Turismo cultural',
  'Turismo gastronómico',
  'Turismo de playa',
  'Turismo histórico',
  'Turismo rural',
  'Turismo de naturaleza',
];

const regions = ['Todas', 'Caribe', 'Andina', 'Pacífica', 'Amazonía', 'Orinoquía'];

export const ExperiencesPage: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [category, setCategory] = useState('Todas');
  const [region, setRegion] = useState('Todas');
  const [destination, setDestination] = useState('Todos');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Experiencias Turísticas en Colombia | 8 Categorías';
    dataProvider
      .getExperiences()
      .then((list) => setExperiences(list))
      .finally(() => setLoading(false));
  }, []);

  const destinationOptions = useMemo(() => {
    const names = Array.from(new Set(experiences.map((e) => e.destination_name).filter(Boolean)));
    return ['Todos', ...names.sort()];
  }, [experiences]);

  const filtered = useMemo(() => {
    return experiences.filter((e) => {
      if (category !== 'Todas' && e.category !== category) return false;
      if (region !== 'Todas' && e.region !== region) return false;
      if (destination !== 'Todos' && e.destination_name !== destination) return false;
      return true;
    });
  }, [experiences, category, region, destination]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <Sparkles className="h-4 w-4" />
          Experiencias en Colombia
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
          Experiencias turísticas por categoría
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Filtra por categoría, región o destino para encontrar aventura, ecoturismo, cultura,
          gastronomía, playas, historia, turismo rural y naturaleza.
        </p>
      </div>

      {/* Filtros */}
      <div className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Categoría
          </p>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  category === cat
                    ? 'bg-selva-700 text-white'
                    : 'bg-arena text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Región
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="input-field"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r === 'Todas' ? 'Todas las regiones' : `Región ${r}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Destino
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="input-field"
            >
              {destinationOptions.map((d) => (
                <option key={d} value={d}>
                  {d === 'Todos' ? 'Todos los destinos' : d}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-azul-800">
            No hay experiencias con esa combinación de filtros
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('Todas');
              setRegion('Todas');
              setDestination('Todos');
            }}
            className="btn-outline mt-4"
          >
            Mostrar todas las experiencias
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exp) => (
            <article key={exp.id} className="card-surface flex flex-col overflow-hidden">
              <div className="relative h-52 overflow-hidden bg-slate-200">
                <img
                  src={exp.image_url}
                  alt={exp.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-azul-800/90 px-3 py-1 text-xs font-bold text-white">
                  {exp.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-selva-700">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {exp.destination_name} ({exp.region})
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {exp.duration}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-azul-800">{exp.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {exp.description}
                </p>
                {exp.highlights?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exp.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-lg bg-arena px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}
                <Link
                  to={`/destinos/${exp.destination_slug}`}
                  className="btn-primary mt-5 bg-selva-700 py-2.5 text-xs hover:bg-selva-800"
                >
                  Explorar destino
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
