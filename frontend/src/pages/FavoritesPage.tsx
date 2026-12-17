import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass } from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import { useFavorites } from '../context/FavoritesContext';
import type { Destination } from '../types';
import { DestinationCard } from '../components/DestinationCard';

export const FavoritesPage: React.FC = () => {
  const { favoriteSlugs } = useFavorites();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Mis Destinos Favoritos | Plataforma Turística de Colombia';
    dataProvider
      .getDestinations()
      .then((all) => {
        setDestinations(all.filter((d) => favoriteSlugs.includes(d.slug)));
      })
      .finally(() => setLoading(false));
  }, [favoriteSlugs]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-600">
          <Heart className="h-4 w-4 fill-current" />
          Lista personal de viaje
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
          Mis destinos favoritos
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Guarda los lugares de Colombia que sueñas conocer para organizar tu próximo itinerario.
        </p>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-4 font-display text-xl font-bold text-azul-800">
            Aún no has guardado destinos favoritos
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Pulsa el ícono de corazón en cualquier destino para añadirlo a tu lista.
          </p>
          <Link to="/destinos" className="btn-primary mt-6 bg-selva-700">
            <Compass className="h-4 w-4" />
            Explorar destinos de Colombia
          </Link>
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
