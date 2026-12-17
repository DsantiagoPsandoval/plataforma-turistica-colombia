import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  Compass,
  MapPin,
  Utensils,
  Sparkles,
  Star,
  Globe2,
  Music,
  Heart,
} from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import { COLOMBIA_CULTURE_HIGHLIGHTS } from '../data/colombiaCatalog';
import type { Destination, Experience, GastronomyDish, RegionInfo, Testimonial } from '../types';
import { DestinationCard } from '../components/DestinationCard';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [regions, setRegions] = useState<RegionInfo[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [gastronomy, setGastronomy] = useState<GastronomyDish[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Colombia, un destino por descubrir | Plataforma Turística de Colombia';
    let active = true;
    Promise.all([
      dataProvider.getRegions(),
      dataProvider.getDestinations({ featured: true }),
      dataProvider.getExperiences({ featured: true }),
      dataProvider.getGastronomy(),
      dataProvider.getTestimonials(),
    ])
      .then(([reg, dest, exp, gast, test]) => {
        if (!active) return;
        setRegions(reg);
        setDestinations(dest.slice(0, 6));
        setExperiences(exp.slice(0, 4));
        setGastronomy(gast.slice(0, 4));
        setTestimonials(test);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/destinos?q=${encodeURIComponent(q)}` : '/destinos');
  };

  return (
    <div>
      {/* HERO PANORÁMICO */}
      <section className="relative overflow-hidden bg-azul-900 text-white">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1920&q=85"
            alt="Panorámica de Colombia"
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-azul-900/95 via-azul-800/75 to-selva-900/45" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-sol-500/40 bg-sol-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sol-500 backdrop-blur-sm">
              <Compass className="h-3.5 w-3.5" />
              5 Regiones · 20 Destinos · Cultura y Biodiversidad
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Colombia, un destino por <span className="text-sol-500">descubrir</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Recorre el país de los dos océanos, tres cordilleras, selva amazónica y el mejor café
              del mundo. Explora destinos, experiencias auténticas, gastronomía tradicional y cultura
              viva.
            </p>

            {/* BUSCADOR DE DESTINOS EN EL HERO */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex flex-col gap-2.5 rounded-2xl bg-white/95 p-2 shadow-elevated backdrop-blur-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Busca Cartagena, Eje Cafetero, Caño Cristales, ballenas, café..."
                  className="w-full rounded-xl bg-transparent py-3 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder-slate-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-primary bg-selva-700 px-6 py-3.5 text-sm hover:bg-selva-800"
              >
                Buscar destinos
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/destinos" className="btn-accent bg-sol-500 text-azul-900 hover:bg-sol-400">
                Explorar destinos
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/experiencias"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Ver experiencias
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* REGIONES TURÍSTICAS DE COLOMBIA (5) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
              <Globe2 className="h-4 w-4" />
              Diversidad geográfica
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
              Explora las 5 regiones turísticas
            </h2>
          </div>
          <Link to="/destinos" className="btn-outline shrink-0 text-xs">
            Ver mapa de destinos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {regions.map((reg) => (
            <Link
              key={reg.id}
              to={`/destinos?region=${encodeURIComponent(reg.name)}`}
              className="group relative h-64 overflow-hidden rounded-2xl bg-azul-900 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
            >
              <img
                src={reg.image_url}
                alt={`Región ${reg.name} de Colombia`}
                loading="lazy"
                className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-azul-900/95 via-azul-900/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[11px] font-bold uppercase tracking-wider text-sol-500">
                  Región
                </span>
                <h3 className="font-display text-xl font-bold">{reg.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-200">{reg.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DESTINOS DESTACADOS */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
                <MapPin className="h-4 w-4" />
                Imperdibles de Colombia
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
                Destinos destacados
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Selección de los lugares más emblemáticos del Caribe, los Andes, el Pacífico, la
                Amazonía y los Llanos Orientales.
              </p>
            </div>
            <Link to="/destinos" className="btn-outline shrink-0">
              Ver los 20 destinos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* EXPERIENCIAS RECOMENDADAS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
              <Sparkles className="h-4 w-4" />
              8 Categorías turísticas
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
              Experiencias recomendadas
            </h2>
          </div>
          <Link to="/experiencias" className="btn-outline shrink-0">
            Todas las experiencias
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {experiences.map((exp) => (
            <article key={exp.id} className="card-surface group flex flex-col overflow-hidden">
              <div className="relative h-44 overflow-hidden bg-slate-200">
                <img
                  src={exp.image_url}
                  alt={exp.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-azul-800/90 px-3 py-1 text-[11px] font-bold text-white">
                  {exp.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold text-selva-700">
                  {exp.region} · {exp.destination_name}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-bold text-azul-800">{exp.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
                  {exp.description}
                </p>
                <Link
                  to={`/destinos/${exp.destination_slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-selva-700 hover:underline"
                >
                  Ver destino asociado
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* GASTRONOMÍA COLOMBIANA */}
      <section className="bg-azul-800 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sol-500">
                <Utensils className="h-4 w-4" />
                Sabores con historia
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                Gastronomía colombiana
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-200">
                Bandeja paisa, ajiaco santafereño, cazuela de mariscos, lechona, pandebono y más
                recetas que cuentan la identidad de cada región.
              </p>
            </div>
            <Link
              to="/gastronomia"
              className="btn-accent shrink-0 bg-sol-500 text-azul-900 hover:bg-sol-400"
            >
              Explorar los 9 platos típicos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {gastronomy.map((dish) => (
              <div
                key={dish.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition hover:bg-white/10"
              >
                <img
                  src={dish.image_url}
                  alt={dish.name}
                  loading="lazy"
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sol-500">
                    Región {dish.region}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">{dish.name}</h3>
                  <p className="mt-1 text-xs text-slate-300">{dish.origin}</p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-200/90">
                    {dish.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CULTURA Y TRADICIONES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
              <Music className="h-4 w-4" />
              Patrimonio vivo
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
              Cultura y tradiciones de Colombia
            </h2>
          </div>
          <Link to="/cultura" className="btn-outline shrink-0">
            Descubrir cultura colombiana
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {COLOMBIA_CULTURE_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="card-surface overflow-hidden">
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="h-40 w-full object-cover"
              />
              <div className="p-5">
                <span className="rounded-full bg-selva-50 px-2.5 py-0.5 text-[11px] font-bold text-selva-700">
                  {item.badge}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-azul-800">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIOS DE VIAJEROS */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
              Comunidad viajera
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
              Testimonios de viajeros
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Reseñas ilustrativas iniciales — administrables en vivo al conectar Supabase.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.id} className="card-surface flex flex-col p-6">
                <div className="flex gap-1 text-sol-500">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">“{t.comment}”</p>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-azul-800">{t.author_name}</p>
                  <p className="text-xs text-slate-500">
                    {t.origin_city} · {t.destination_name}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-gradient-to-r from-selva-700 to-azul-800 p-8 text-center text-white sm:p-10">
            <h3 className="font-display text-2xl font-bold sm:text-3xl">
              ¿Planeando tu próxima ruta por Colombia?
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-100">
              Guarda tus destinos favoritos, explora opciones de transporte turístico o escríbenos
              para recibir asesoría personalizada.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/favoritos" className="btn-accent bg-sol-500 text-azul-900">
                <Heart className="h-4 w-4" />
                Ver mis favoritos
              </Link>
              <Link
                to="/contacto"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                Ir a contacto
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
