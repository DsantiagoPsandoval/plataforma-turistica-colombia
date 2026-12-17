import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, MapPin } from 'lucide-react';
import type { Destination } from '../types';
import { useFavorites } from '../context/FavoritesContext';
import { formatCOP } from '../lib/formatters';

export const DestinationCard: React.FC<{ destination: Destination }> = ({ destination }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(destination.slug);

  return (
    <article className="group relative flex h-[285px] flex-col justify-end overflow-hidden rounded-[14px] border border-[#22263f] bg-[#080b19] text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#6d4bd0]">
      <div
        className="tour-pic-mask absolute inset-x-0 top-0 h-[185px] bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
        style={{ backgroundImage: `url(${destination.image_url})` }}
      />

      <Link
        to={`/destinos/${destination.slug}`}
        aria-label={destination.name}
        className="absolute inset-0 z-10"
      />

      <div className="absolute left-3.5 top-3.5 z-20 flex items-center gap-1.5">
        {destination.featured ? (
          <span className="bg-neon-grad rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
            {destination.region}
          </span>
        ) : (
          <span className="rounded-full border border-white/15 bg-[#050712]/75 px-3 py-1 text-[11px] font-semibold text-[#d9dbee] backdrop-blur-sm">
            {destination.region}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(destination.slug, destination.id);
        }}
        aria-pressed={saved}
        aria-label={saved ? 'Quitar de favoritos' : 'Guardar en favoritos'}
        className={`absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-[#050712]/70 backdrop-blur-sm transition ${
          saved ? 'text-[#ff6fae]' : 'text-[#f3f4fb] hover:text-[#ff6fae]'
        }`}
      >
        <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
      </button>

      <div className="relative z-10 px-4 pb-4 pointer-events-none">
        <h3 className="font-sans text-[1.08rem] font-semibold text-[#f3f4fb]">
          {destination.name}
        </h3>
        <p className="mt-0.5 truncate border-b border-[#1b1f36] pb-3 text-xs text-[#c3c6dd]">
          <MapPin className="mr-1 inline h-3 w-3 text-[#a78bfa]" />
          {destination.department || destination.location} · {destination.short_description}
        </p>
        <div className="mt-2.5 flex items-end justify-between gap-2 text-xs text-[#a3a7c2]">
          <span>
            Desde
            <strong className="block text-sm font-semibold text-[#5b95ff]">
              {formatCOP(destination.price_cop)}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1 text-[#f3f4fb]">
            <Clock className="h-3.5 w-3.5 text-[#a78bfa]" />
            {destination.duration}
          </span>
        </div>
      </div>
    </article>
  );
};
