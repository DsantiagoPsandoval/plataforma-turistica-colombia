import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, ArrowRight, Sparkles } from 'lucide-react';
import type { Destination } from '../types';
import { useFavorites } from '../context/FavoritesContext';

export const DestinationCard: React.FC<{ destination: Destination }> = ({ destination }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(destination.slug);

  return (
    <article className="card-surface group flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-elevated">
      <div className="relative h-56 overflow-hidden bg-slate-200">
        <Link to={`/destinos/${destination.slug}`}>
          <img
            src={destination.image_url}
            alt={`${destination.name}, ${destination.department || destination.region}, Colombia`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-azul-900/80 via-azul-900/15 to-transparent" />

        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-selva-700 shadow-sm">
            {destination.region}
          </span>
          {destination.featured && (
            <span className="rounded-full bg-sol-500 px-2.5 py-1 text-xs font-bold text-azul-900 shadow-sm">
              Destacado
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(destination.slug, destination.id)}
          aria-label={saved ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm transition ${
            saved
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-white/90 text-slate-600 hover:bg-white hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
          <Link to={`/destinos/${destination.slug}`} className="hover:underline">
            <h3 className="font-display text-xl font-bold leading-snug">{destination.name}</h3>
          </Link>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-sol-500" />
            {destination.department || destination.location}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
          {destination.short_description}
        </p>

        {destination.attractions?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
            {destination.attractions.slice(0, 3).map((attr) => (
              <span
                key={attr}
                className="inline-flex items-center gap-1 rounded-lg bg-arena px-2.5 py-1 text-[11px] font-semibold text-azul-800"
              >
                <Sparkles className="h-3 w-3 text-selva-700" />
                {attr}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Link
            to={`/destinos/${destination.slug}`}
            className="btn-primary flex-1 bg-selva-700 py-2.5 text-xs hover:bg-selva-800"
          >
            Consultar más información
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
