import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Heart,
  Share2,
  CheckCircle2,
  Sparkles,
  Utensils,
  Compass,
  Info,
  X,
  CalendarCheck,
  MessageCircle,
} from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import type { Destination } from '../types';
import { useFavorites } from '../context/FavoritesContext';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { DestinationCard } from '../components/DestinationCard';

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { company } = useCompany();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [destination, setDestination] = useState<Destination | null>(null);
  const [related, setRelated] = useState<Destination[]>([]);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    dataProvider
      .getDestinationBySlug(slug)
      .then(async (dest) => {
        if (!active) return;
        setDestination(dest);
        if (dest) {
          document.title = `${dest.name} (${dest.region}) | Plataforma Turística de Colombia`;
          const allInRegion = await dataProvider.getDestinations({ region: dest.region });
          if (active) {
            setRelated(allInRegion.filter((d) => d.slug !== dest.slug).slice(0, 3));
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = async () => {
    if (!destination) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${destination.name} — Colombia Turismo`,
          text: destination.short_description,
          url: shareUrl,
        });
        return;
      } catch {
        // Usuario canceló
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // Fallback
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-azul-800">Destino no encontrado</h1>
        <p className="mt-2 text-sm text-slate-600">
          El destino que buscas no existe o fue movido.
        </p>
        <Link to="/destinos" className="btn-primary mt-6 bg-selva-700">
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo de destinos
        </Link>
      </div>
    );
  }

  const saved = isFavorite(destination.slug);
  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola, quiero recibir más información sobre el destino ${destination.name} (${destination.region}, Colombia).`
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/destinos"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-selva-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a destinos
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(destination.slug, destination.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              saved
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            {saved ? 'Guardado en favoritos' : 'Guardar favorito'}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Share2 className="h-4 w-4" />
            {copiedShare ? '¡Enlace copiado!' : 'Compartir'}
          </button>
        </div>
      </div>

      {/* HERO DEL DESTINO */}
      <div className="mt-5 overflow-hidden rounded-3xl bg-azul-900 shadow-elevated">
        <div className="relative h-72 sm:h-[420px]">
          <img
            src={destination.image_url}
            alt={destination.name}
            onClick={() => setLightboxImg(destination.image_url)}
            className="h-full w-full cursor-zoom-in object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-azul-900/90 via-azul-900/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-sol-500 px-3 py-1 text-xs font-bold text-azul-900">
                Región {destination.region}
              </span>
              {destination.department && (
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  {destination.department}
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
              {destination.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-200">
              <MapPin className="h-4 w-4 text-sol-500" />
              {destination.location}
            </p>
          </div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="card-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-azul-800">
              Descubre {destination.name}
            </h2>
            <p className="mt-4 leading-relaxed text-slate-700">{destination.description}</p>
          </section>

          {/* Atractivos y Actividades */}
          <div className="grid gap-6 sm:grid-cols-2">
            <section className="card-surface p-6">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold text-azul-800">
                <Sparkles className="h-5 w-5 text-sol-600" />
                Atractivos turísticos
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {destination.attractions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-selva-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card-surface p-6">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold text-azul-800">
                <Compass className="h-5 w-5 text-selva-700" />
                Actividades disponibles
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {destination.activities.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-azul-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Gastronomía representativa */}
          {destination.representative_gastronomy?.length > 0 && (
            <section className="card-surface p-6 sm:p-8">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold text-azul-800">
                <Utensils className="h-5 w-5 text-sol-600" />
                Gastronomía representativa
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {destination.representative_gastronomy.map((dish) => (
                  <span
                    key={dish}
                    className="rounded-xl bg-sol-50 px-3.5 py-2 text-xs font-bold text-azul-800"
                  >
                    {dish}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Galería fotográfica con Lightbox */}
          {destination.gallery_urls?.length > 0 && (
            <section className="card-surface p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-azul-800">
                Galería fotográfica
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Haz clic en cualquier fotografía para verla ampliada.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {destination.gallery_urls.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setLightboxImg(url)}
                    className="group overflow-hidden rounded-xl bg-slate-100 focus:outline-none focus:ring-2 focus:ring-selva-700"
                  >
                    <img
                      src={url}
                      alt={`${destination.name} vista ${idx + 1}`}
                      loading="lazy"
                      className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* BARRA LATERAL: UBICACIÓN, RECOMENDACIONES Y CONSULTA */}
        <aside className="space-y-5">
          <div className="card-surface sticky top-24 space-y-5 p-6">
            <div>
              <h3 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wider text-selva-700">
                <MapPin className="h-4 w-4" />
                Cómo llegar y ubicación
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {destination.location_info || destination.location}
              </p>
            </div>

            {destination.recommendations?.length > 0 && (
              <div className="border-t border-slate-100 pt-5">
                <h3 className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-wider text-azul-800">
                  <Info className="h-4 w-4 text-sol-600" />
                  Recomendaciones para visitantes
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                  {destination.recommendations.map((rec) => (
                    <li key={rec} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-selva-700" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2.5 border-t border-slate-100 pt-5">
              <Link
                to={`/reservar?destino=${encodeURIComponent(destination.id)}`}
                className="btn-primary w-full bg-selva-700 py-3 text-xs hover:bg-selva-800"
              >
                <CalendarCheck className="h-4 w-4" />
                Solicitar transporte o recorrido
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* DESTINOS RELACIONADOS */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="font-display text-2xl font-bold text-azul-800 sm:text-3xl">
            Más destinos en la Región {destination.region}
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((d) => (
              <DestinationCard key={d.id} destination={d} />
            ))}
          </div>
        </section>
      )}

      {/* LIGHTBOX AMPLIADO */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            aria-label="Cerrar imagen ampliada"
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxImg}
            alt={destination.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
