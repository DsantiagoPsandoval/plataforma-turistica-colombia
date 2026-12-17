import React, { useEffect, useState } from 'react';
import { Utensils, MapPin } from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import type { GastronomyDish } from '../types';

const regions = ['Todas', 'Andina', 'Caribe', 'Pacífica', 'Amazonía', 'Orinoquía'];

export const GastronomyPage: React.FC = () => {
  const [dishes, setDishes] = useState<GastronomyDish[]>([]);
  const [region, setRegion] = useState('Todas');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Gastronomía Colombiana | Platos Típicos por Región';
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    dataProvider
      .getGastronomy(region)
      .then((list) => {
        if (active) setDishes(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [region]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <Utensils className="h-4 w-4" />
          Cocina tradicional de Colombia
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
          Gastronomía colombiana
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Recorre Colombia a través de sus platos emblemáticos: ingredientes nativos, herencia
          indígena, africana y española en cada región.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {regions.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRegion(r)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              region === r
                ? 'bg-selva-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {r === 'Todas' ? 'Todas las regiones' : `Región ${r}`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : dishes.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-azul-800">
            No hay platos registrados en esta región todavía
          </p>
          <button type="button" onClick={() => setRegion('Todas')} className="btn-outline mt-4">
            Ver todos los platos
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dishes.map((dish) => (
            <article key={dish.id} className="card-surface flex flex-col overflow-hidden">
              <div className="relative h-56 overflow-hidden bg-slate-200">
                <img
                  src={dish.image_url}
                  alt={dish.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-sol-500 px-3 py-1 text-xs font-bold text-azul-900">
                  Región {dish.region}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-display text-2xl font-bold text-azul-800">{dish.name}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-selva-700">
                  <MapPin className="h-3.5 w-3.5" />
                  Origen: {dish.origin}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {dish.description}
                </p>
                {dish.ingredients?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                    {dish.ingredients.map((ing) => (
                      <span
                        key={ing}
                        className="rounded-lg bg-arena px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
