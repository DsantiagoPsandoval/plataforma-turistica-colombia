import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  Heart,
  Map,
  MessageCircle,
  Plane,
  Play,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Utensils,
  X,
} from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import type { Destination, GastronomyDish, RegionInfo } from '../types';
import { useFavorites } from '../context/FavoritesContext';
import { useLang } from '../context/LanguageContext';
import { useCompany } from '../context/CompanyContext';
import { formatCOP, getTodayISO } from '../lib/formatters';
import { buildWhatsAppUrl } from '../lib/whatsapp';

const PLACES = [
  'Aeropuerto El Dorado (BOG)',
  'La Candelaria / Centro Histórico',
  'Zona T / Parque de la 93',
  'Usaquén / Norte Bogotá',
  'Cartagena de Indias',
  'Medellín / Aeropuerto JMC',
  'Eje Cafetero (Salento / Armenia)',
  'Santa Marta / Parque Tayrona',
  'Villa de Leyva',
  'Barichara / San Gil',
];

const QUICK_VEHICLES = [
  { name: 'Sedán Ejecutivo', max: 3, rate: 140000 },
  { name: 'SUV 4x4 Premium', max: 4, rate: 260000 },
  { name: 'Van Ejecutiva', max: 10, rate: 480000 },
  { name: 'Van Sprinter Turística', max: 15, rate: 690000 },
];

interface SavedReq {
  id: number;
  summary: Array<[string, string]>;
}

const REQ_STORAGE = 'colombia_saved_requests';

export const HomePage: React.FC = () => {
  const { lang } = useLang();
  const { company } = useCompany();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Catálogos
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [regions, setRegions] = useState<RegionInfo[]>([]);
  const [gastronomy, setGastronomy] = useState<GastronomyDish[]>([]);
  const [tourExpanded, setTourExpanded] = useState(false);
  const [tourFilter, setTourFilter] = useState('Todos');

  // Formulario de traslado instantáneo
  const [fromPlace, setFromPlace] = useState(PLACES[0]);
  const [toPlace, setToPlace] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [travelTime, setTravelTime] = useState('10:00');
  const [pax, setPax] = useState(2);
  const [formError, setFormError] = useState('');
  const [availableVehicles, setAvailableVehicles] = useState<typeof QUICK_VEHICLES>([]);

  // Simulación de mapa en tiempo real
  const routeRef = useRef<SVGPathElement | null>(null);
  const [carPos, setCarPos] = useState({ x: 76, y: 107, angle: -10 });
  const [progress, setProgress] = useState(0);
  const [activeDestLabel, setActiveDestLabel] = useState('');

  // Carruseles
  const svcRailRef = useRef<HTMLDivElement | null>(null);
  const tourRailRef = useRef<HTMLDivElement | null>(null);

  // Modal de solicitud rápida + Mis solicitudes
  const [modalVehicle, setModalVehicle] = useState<(typeof QUICK_VEHICLES)[0] | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientHotel, setClientHotel] = useState('');
  const [modalError, setModalError] = useState('');
  const [preparedReq, setPreparedReq] = useState<SavedReq | null>(null);
  const [showMine, setShowMine] = useState(false);
  const [savedReqs, setSavedReqs] = useState<SavedReq[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(REQ_STORAGE) || '[]');
    } catch {
      return [];
    }
  });
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2400);
  };

  useEffect(() => {
    document.title =
      lang === 'es'
        ? 'Colombia Experiencias | Traslados, Tours y Destinos sin Límites'
        : 'Colombia Experiences | Transfers, Tours & Destinations without Limits';
  }, [lang]);

  useEffect(() => {
    Promise.all([
      dataProvider.getDestinations(),
      dataProvider.getRegions(),
      dataProvider.getGastronomy(),
    ]).then(([dests, regs, gast]) => {
      setDestinations(dests);
      setRegions(regs);
      setGastronomy(gast.slice(0, 4));
    });
  }, []);

  // Animación del vehículo en el mapa SVG
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => (prev < 1 && !document.hidden ? Math.min(1, prev + 1 / 320) : prev));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const path = routeRef.current;
    if (!path) return;
    try {
      const len = path.getTotalLength();
      const at = len * progress * 0.92;
      const a = path.getPointAtLength(at);
      const b = path.getPointAtLength(Math.min(len, at + 2));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      setCarPos({ x: a.x, y: a.y, angle });
    } catch {
      // ignore SVG length before paint
    }
  }, [progress]);

  const etaMinutes = Math.ceil(18 * (1 - progress));

  const handleSwap = () => {
    const prevFrom = fromPlace;
    const prevTo = toPlace || PLACES[1];
    setFromPlace(prevTo);
    setToPlace(prevFrom === prevTo ? '' : prevFrom);
    setAvailableVehicles([]);
  };

  const handleSearchTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!fromPlace || !toPlace || !travelDate || !travelTime) {
      setFormError(
        lang === 'es' ? 'Completa todos los campos para buscar disponibilidad.' : 'Please complete all fields.'
      );
      return;
    }
    if (fromPlace === toPlace) {
      setFormError(
        lang === 'es'
          ? 'El origen y el destino deben ser distintos.'
          : 'Pick-up and drop-off must be different.'
      );
      return;
    }
    if (travelDate < getTodayISO()) {
      setFormError(
        lang === 'es' ? 'Elige una fecha actual o futura.' : 'Choose a current or future date.'
      );
      return;
    }
    setAvailableVehicles(QUICK_VEHICLES.filter((v) => v.max >= pax));
  };

  const handlePrepareRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    if (!clientName.trim()) {
      setModalError(lang === 'es' ? 'Escribe tu nombre completo.' : 'Enter your full name.');
      return;
    }
    if (clientPhone.replace(/\D/g, '').length < 7) {
      setModalError(
        lang === 'es'
          ? 'Escribe un número de teléfono o WhatsApp válido.'
          : 'Enter a valid phone or WhatsApp number.'
      );
      return;
    }
    if (!modalVehicle) return;

    const summary: Array<[string, string]> = [
      [lang === 'es' ? 'Servicio' : 'Service', lang === 'es' ? 'Traslado privado' : 'Private transfer'],
      [lang === 'es' ? 'Origen' : 'Pick-up', fromPlace],
      [lang === 'es' ? 'Destino' : 'Drop-off', toPlace],
      [lang === 'es' ? 'Fecha y hora' : 'Date & time', `${travelDate} · ${travelTime}`],
      [lang === 'es' ? 'Pasajeros' : 'Passengers', String(pax)],
      [lang === 'es' ? 'Vehículo' : 'Vehicle', `${modalVehicle.name} (${formatCOP(modalVehicle.rate)})`],
      [lang === 'es' ? 'Nombre' : 'Name', clientName.trim()],
      [lang === 'es' ? 'Teléfono' : 'Phone', clientPhone.trim()],
    ];
    if (clientHotel.trim()) {
      summary.push([lang === 'es' ? 'Hotel / Dirección' : 'Hotel / Address', clientHotel.trim()]);
    }

    const req: SavedReq = { id: Date.now(), summary };
    const next = [req, ...savedReqs];
    setSavedReqs(next);
    try {
      localStorage.setItem(REQ_STORAGE, JSON.stringify(next));
    } catch {
      // ignore
    }
    setActiveDestLabel(toPlace);
    setProgress(0);
    setPreparedReq(req);
  };

  const deleteSavedReq = (id: number) => {
    const next = savedReqs.filter((r) => r.id !== id);
    setSavedReqs(next);
    try {
      localStorage.setItem(REQ_STORAGE, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const scrollRail = (ref: React.RefObject<HTMLDivElement | null>, dir: number) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 310, behavior: 'smooth' });
  };

  const filteredDestinations = useMemo(() => {
    if (tourFilter === 'Todos') return destinations;
    if (tourFilter === 'Favoritos') return destinations.filter((d) => isFavorite(d.slug));
    return destinations.filter((d) => d.region === tourFilter);
  }, [destinations, tourFilter, isFavorite]);

  const services = [
    {
      id: 'transfer',
      icon: Plane,
      title: lang === 'es' ? 'Traslados' : 'Transfers',
      desc:
        lang === 'es'
          ? 'Del aeropuerto a tu hotel y rutas privadas por Colombia.'
          : 'Airport to hotel and private routes across Colombia.',
      img: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80',
      to: '/vehiculos',
    },
    {
      id: 'tours',
      icon: Map,
      title: lang === 'es' ? 'Tours por Colombia' : 'Colombia Tours',
      desc:
        lang === 'es'
          ? 'Recorre 20 destinos en las 5 regiones con guías expertos.'
          : 'Explore 20 destinations across 5 regions with expert guides.',
      img: 'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=800&q=80',
      to: '/destinos',
    },
    {
      id: 'exp',
      icon: Sparkles,
      title: lang === 'es' ? 'Experiencias' : 'Experiences',
      desc:
        lang === 'es'
          ? 'Aventura, ecoturismo, café, cultura, playas y gastronomía.'
          : 'Adventure, ecotourism, coffee, culture, beaches & food.',
      img: 'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=800&q=80',
      to: '/experiencias',
    },
    {
      id: 'corp',
      icon: Briefcase,
      title: lang === 'es' ? 'Empresas' : 'Business',
      desc:
        lang === 'es'
          ? 'Soluciones de transporte ejecutivo y corporativo.'
          : 'Executive and corporate transport solutions.',
      img: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
      to: '/contacto',
    },
  ];

  const filterChips = ['Todos', 'Favoritos', 'Caribe', 'Andina', 'Pacífica', 'Amazonía', 'Orinoquía'];

  return (
    <div className="mx-auto max-w-[1216px] px-4 sm:px-6">
      {/* HERO FUTURISTA CON MÁSCARA OSCURA */}
      <section className="relative min-h-[520px] pt-6 sm:pt-12">
        <div
          role="img"
          aria-label="Paisaje panorámico de Colombia al anochecer"
          className="hero-mask relative mb-4 aspect-[724/480] w-full rounded-2xl bg-cover bg-center md:absolute md:bottom-0 md:right-0 md:top-0 md:mb-0 md:aspect-auto md:w-[min(62%,840px)] md:rounded-none"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1600&q=85)',
          }}
        />

        <div className="relative z-10 max-w-[640px] py-4 md:py-12">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.06em] text-[#4f9dff]">
            {lang === 'es'
              ? 'Traslados • Tours • Experiencias'
              : 'Transfers • Tours • Experiences'}
          </p>

          <h1 className="font-display text-4xl font-medium leading-[1.16] tracking-tight text-[#f3f4fb] sm:text-5xl lg:text-[3.45rem]">
            {lang === 'es' ? 'Descubre' : 'Discover'}{' '}
            <em className="text-neon-grad not-italic font-bold">Colombia</em>
            <br />
            {lang === 'es' ? 'sin límites' : 'without limits'}
          </h1>

          <p className="mt-5 max-w-[26em] text-[1.08rem] leading-[1.7] text-[#e4e6f5]">
            {lang === 'es'
              ? 'Traslados premium, 20 destinos emblemáticos y tours inolvidables por el país que lo tiene todo.'
              : 'Premium transfers, 20 iconic destinations and unforgettable tours around the country that has it all.'}
          </p>

          <ul className="my-8 flex flex-wrap gap-x-7 gap-y-4">
            <li className="flex items-center gap-3 text-xs leading-snug text-[#f3f4fb]">
              <span className="icon-ring">
                <Plane className="h-5 w-5" />
              </span>
              <span>
                {lang === 'es' ? 'Traslados' : 'Transfers'}
                <br />
                <span className="text-[#a3a7c2]">
                  {lang === 'es' ? 'Aeropuerto ↔ Hotel' : 'Airport ↔ Hotel'}
                </span>
              </span>
            </li>
            <li className="flex items-center gap-3 text-xs leading-snug text-[#f3f4fb]">
              <span className="icon-ring">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span>
                {lang === 'es' ? 'Seguridad' : 'Safety'}
                <br />
                <span className="text-[#a3a7c2]">{lang === 'es' ? 'y confianza' : '& trust'}</span>
              </span>
            </li>
            <li className="flex items-center gap-3 text-xs leading-snug text-[#f3f4fb]">
              <span className="icon-ring">
                <Clock className="h-5 w-5" />
              </span>
              <span>
                {lang === 'es' ? 'Disponibilidad' : 'Available'}
                <br />
                <span className="text-[#a3a7c2]">24/7</span>
              </span>
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-7">
            <a href="#reserva" className="btn-primary min-h-[54px] gap-5 px-8">
              <span>{lang === 'es' ? 'Reservar ahora' : 'Book now'}</span>
              <ArrowRight className="h-5 w-5" />
            </a>
            <a
              href="#tours"
              className="inline-flex items-center gap-3 text-sm font-medium text-[#f3f4fb] transition hover:text-[#a78bfa]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full border border-[#2b2f55] bg-[#0b0e20]">
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
              <span>{lang === 'es' ? 'Ver tours populares' : 'See popular tours'}</span>
            </a>
          </div>
        </div>
      </section>

      {/* RESERVA EN SEGUNDOS + MAPA EN TIEMPO REAL */}
      <section id="reserva" className="mt-4 grid gap-5 lg:grid-cols-[2.1fr_1fr]">
        <form onSubmit={handleSearchTransfer} className="panel-dark p-6" noValidate>
          <h2 className="font-sans text-xl font-semibold text-[#f3f4fb]">
            {lang === 'es' ? 'Reserva tu traslado en segundos' : 'Book your transfer in seconds'}
          </h2>

          <div className="mt-5 grid items-center gap-2.5 sm:grid-cols-[1fr_36px_1.15fr]">
            <div className="flex min-h-[66px] flex-col justify-center rounded-xl border border-[#22263f] bg-[#0e1224] px-3.5 py-2 focus-within:border-[#a855f7]">
              <label htmlFor="from" className="text-[0.72rem] text-[#a3a7c2]">
                {lang === 'es' ? 'Origen' : 'Pick-up'}
              </label>
              <select
                id="from"
                value={fromPlace}
                onChange={(e) => {
                  setFromPlace(e.target.value);
                  setAvailableVehicles([]);
                }}
                className="w-full bg-transparent pt-0.5 text-sm font-medium text-[#f3f4fb] outline-none"
              >
                {PLACES.map((p) => (
                  <option key={p} value={p} className="bg-[#0e1224]">
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label="Intercambiar origen y destino"
              className="mx-auto grid h-10 w-9 place-items-center rounded-[10px] bg-[#151933] text-[#a78bfa] transition hover:bg-[#20264a]"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <div className="flex min-h-[66px] flex-col justify-center rounded-xl border border-[#22263f] bg-[#0e1224] px-3.5 py-2 focus-within:border-[#a855f7]">
              <label htmlFor="to" className="text-[0.72rem] text-[#a3a7c2]">
                {lang === 'es' ? 'Destino' : 'Drop-off'}
              </label>
              <select
                id="to"
                value={toPlace}
                onChange={(e) => {
                  setToPlace(e.target.value);
                  setAvailableVehicles([]);
                }}
                className="w-full bg-transparent pt-0.5 text-sm font-medium text-[#f3f4fb] outline-none"
              >
                <option value="" className="bg-[#0e1224]">
                  {lang === 'es' ? 'Selecciona tu destino' : 'Select your destination'}
                </option>
                {PLACES.map((p) => (
                  <option key={p} value={p} className="bg-[#0e1224]">
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.55fr]">
            <div className="flex min-h-[66px] flex-col justify-center rounded-xl border border-[#22263f] bg-[#0e1224] px-3.5 py-2 focus-within:border-[#a855f7]">
              <label htmlFor="date" className="text-[0.72rem] text-[#a3a7c2]">
                {lang === 'es' ? 'Fecha' : 'Date'}
              </label>
              <input
                id="date"
                type="date"
                min={getTodayISO()}
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full bg-transparent pt-0.5 text-sm font-medium text-[#f3f4fb] outline-none"
              />
            </div>

            <div className="flex min-h-[66px] flex-col justify-center rounded-xl border border-[#22263f] bg-[#0e1224] px-3.5 py-2 focus-within:border-[#a855f7]">
              <label htmlFor="time" className="text-[0.72rem] text-[#a3a7c2]">
                {lang === 'es' ? 'Hora' : 'Time'}
              </label>
              <input
                id="time"
                type="time"
                value={travelTime}
                onChange={(e) => setTravelTime(e.target.value)}
                className="w-full bg-transparent pt-0.5 text-sm font-medium text-[#f3f4fb] outline-none"
              />
            </div>

            <div className="flex min-h-[66px] flex-col justify-center rounded-xl border border-[#22263f] bg-[#0e1224] px-3.5 py-2">
              <span className="text-[0.72rem] text-[#a3a7c2]">
                {lang === 'es' ? 'Pasajeros' : 'Passengers'}
              </span>
              <div className="mt-1 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPax((n) => Math.max(1, n - 1))}
                  disabled={pax <= 1}
                  className="h-7 w-7 rounded-lg bg-[#1a1f3c] text-sm font-bold disabled:opacity-35"
                >
                  −
                </button>
                <span className="min-w-[1.5rem] text-center text-sm font-semibold">{pax}</span>
                <button
                  type="button"
                  onClick={() => setPax((n) => Math.min(15, n + 1))}
                  disabled={pax >= 15}
                  className="h-7 w-7 rounded-lg bg-[#1a1f3c] text-sm font-bold disabled:opacity-35"
                >
                  +
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary min-h-[66px] px-4 text-sm">
              <span>{lang === 'es' ? 'Buscar disponibilidad' : 'Check availability'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {formError && <p className="mt-3 text-xs font-medium text-[#ff8a9b]">{formError}</p>}

          {availableVehicles.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {availableVehicles.map((v) => (
                <div
                  key={v.name}
                  className="flex flex-col justify-between rounded-xl border border-[#22263f] bg-[#0e1224] p-3.5"
                >
                  <div>
                    <b className="text-sm text-[#f3f4fb]">{v.name}</b>
                    <small className="block text-xs text-[#a3a7c2]">
                      {lang === 'es' ? `Hasta ${v.max} pasajeros` : `Up to ${v.max} passengers`}
                    </small>
                    <span className="mt-1 block text-xs font-bold text-[#5b95ff]">
                      {formatCOP(v.rate)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setModalVehicle(v);
                      setPreparedReq(null);
                      setModalError('');
                    }}
                    className="btn-primary mt-3 min-h-[38px] rounded-[10px] px-3 py-1.5 text-xs"
                  >
                    {lang === 'es' ? 'Elegir' : 'Choose'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* MAPA SIMULADO EN TIEMPO REAL */}
        <aside className="panel-dark flex flex-col justify-between p-6">
          <div>
            <h2 className="mb-3 font-sans text-[0.95rem] font-semibold text-[#f3f4fb]">
              {lang === 'es' ? 'Tu viaje en tiempo real' : 'Your ride in real time'}
            </h2>
            <svg
              className="block w-full rounded-[10px] bg-[#0c1022]"
              viewBox="0 0 310 130"
              role="img"
              aria-label="Simulación de recorrido en tiempo real"
            >
              <g stroke="#1d2340" strokeWidth="3" fill="none">
                <path d="M0 28 310 8M0 66 310 42M0 104 310 84M0 135 310 118M40 0 62 130M100 0 122 130M168 0 186 130M232 0 254 130M288 0 305 130" />
              </g>
              <defs>
                <linearGradient id="routeGrad" gradientUnits="userSpaceOnUse" x1="76" y1="0" x2="250" y2="0">
                  <stop stopColor="#3b82f6" />
                  <stop offset="1" stopColor="#c04cf0" />
                </linearGradient>
              </defs>
              <path
                ref={routeRef}
                d="M76 107C105 102 130 98 160 94S160 68 185 62 230 56 250 45"
                fill="none"
                stroke="url(#routeGrad)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="76" cy="107" r="4" fill="#5b95ff" />
              <circle cx="250" cy="45" r="4" fill="#b061f5" />
              <path
                d="M250 40c-7-9-11-13-11-19a11 11 0 1 1 22 0c0 6-4 10-11 19z"
                fill="#141933"
                stroke="#8f86ff"
                strokeWidth="1.5"
              />
              <circle cx="250" cy="21" r="4" fill="#fff" />
              <g transform={`translate(${carPos.x} ${carPos.y}) rotate(${carPos.angle})`}>
                <rect x="-10" y="-5" width="20" height="10" rx="4" fill="#eef0ff" />
                <rect x="-3" y="-4" width="8" height="8" rx="2" fill="#343a66" />
              </g>
            </svg>

            <div className="mt-4 flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[#6d3fb8] bg-[#151933] text-[#a78bfa]">
                <UserCheck className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <b className="block truncate text-sm text-[#f3f4fb]">
                  {etaMinutes > 0
                    ? lang === 'es'
                      ? 'Tu conductor está en camino'
                      : 'Your driver is on the way'
                    : lang === 'es'
                      ? 'Tu conductor llegó'
                      : 'Your driver has arrived'}
                </b>
                <small className="block truncate text-[#a3a7c2]">
                  {activeDestLabel
                    ? `→ ${activeDestLabel}`
                    : lang === 'es'
                      ? 'Llegada estimada'
                      : 'Estimated arrival'}
                </small>
              </div>
              <span className="whitespace-nowrap text-lg font-semibold tabular-nums text-[#8f86ff]">
                {etaMinutes > 0 ? `${etaMinutes} min` : '✓'}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#1b1f36] pt-3 text-xs text-[#a3a7c2]">
            <span>{lang === 'es' ? 'Simulación de ejemplo' : 'Sample simulation'}</span>
            <button
              type="button"
              onClick={() => setProgress(0)}
              className="font-semibold text-[#a78bfa] hover:underline"
            >
              {lang === 'es' ? 'Repetir' : 'Replay'}
            </button>
          </div>
        </aside>
      </section>

      {/* NUESTROS SERVICIOS */}
      <section id="servicios" className="pt-12">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-sans text-2xl font-semibold text-[#f3f4fb]">
            {lang === 'es' ? 'Nuestros servicios' : 'Our services'}
          </h2>
          <div className="flex items-center gap-2">
            <Link to="/experiencias" className="mr-2 text-xs font-medium text-[#a78bfa] hover:underline">
              {lang === 'es' ? 'Ver todos ›' : 'See all ›'}
            </Link>
            <button
              type="button"
              onClick={() => scrollRail(svcRailRef, -1)}
              aria-label="Anterior"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#22263f] hover:border-[#a855f7]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(svcRailRef, 1)}
              aria-label="Siguiente"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#22263f] hover:border-[#a855f7]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={svcRailRef}
          className="grid grid-flow-col auto-cols-[80%] gap-4 overflow-x-auto pb-2 sm:auto-cols-[46%] lg:grid-flow-row lg:grid-cols-4"
          style={{ scrollbarWidth: 'none' }}
        >
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.id}
                to={s.to}
                className="group flex flex-col overflow-hidden rounded-[14px] border border-[#22263f] bg-[#080b19] transition duration-200 hover:-translate-y-1 hover:border-[#6d4bd0]"
              >
                <div className="flex flex-1 gap-3 p-4">
                  <span className="icon-ring h-11 w-11">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold text-[#f3f4fb]">{s.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#a3a7c2]">{s.desc}</p>
                  </div>
                </div>
                <div
                  className="aspect-[274/122] w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                  style={{ backgroundImage: `url(${s.img})` }}
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* TOURS Y DESTINOS POPULARES */}
      <section id="tours" className="pt-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-sans text-2xl font-semibold text-[#f3f4fb]">
            {lang === 'es' ? 'Tours y destinos populares' : 'Popular tours & destinations'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTourExpanded((v) => !v)}
              className="mr-2 text-xs font-medium text-[#a78bfa] hover:underline"
            >
              {tourExpanded
                ? lang === 'es'
                  ? 'Ver menos'
                  : 'See less'
                : lang === 'es'
                  ? 'Explorar los 20 destinos ›'
                  : 'Explore all 20 destinations ›'}
            </button>
            <button
              type="button"
              onClick={() => scrollRail(tourRailRef, -1)}
              aria-label="Anterior"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#22263f] hover:border-[#a855f7]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(tourRailRef, 1)}
              aria-label="Siguiente"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#22263f] hover:border-[#a855f7]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chips de filtro */}
        <div className="mb-4 flex flex-wrap gap-2">
          {filterChips.map((chip) => {
            const active = tourFilter === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setTourFilter(chip);
                  if (chip !== 'Todos') setTourExpanded(true);
                }}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-[#a855f7] bg-[#2a1f55] text-white'
                    : 'border-[#22263f] text-[#d9dbee] hover:border-[#a78bfa]'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {filteredDestinations.length === 0 ? (
          <p className="py-10 text-sm text-[#a3a7c2]">
            {lang === 'es'
              ? 'Aún no tienes favoritos. Toca el corazón de un destino para guardarlo.'
              : 'No favorites yet. Tap the heart on a destination to save it.'}
          </p>
        ) : (
          <div
            ref={tourRailRef}
            className={
              tourExpanded
                ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid grid-flow-col auto-cols-[80%] gap-4 overflow-x-auto pb-2 sm:auto-cols-[46%] lg:auto-cols-[calc((100%-48px)/4)]'
            }
            style={{ scrollbarWidth: 'none' }}
          >
            {filteredDestinations.map((dest, idx) => {
              const saved = isFavorite(dest.slug);
              return (
                <article
                  key={dest.id}
                  className="group relative flex h-[260px] flex-col justify-end overflow-hidden rounded-[14px] border border-[#22263f] bg-[#080b19] transition duration-200 hover:-translate-y-1 hover:border-[#6d4bd0]"
                >
                  <div
                    className="tour-pic-mask absolute inset-x-0 top-0 h-[170px] bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url(${dest.image_url})` }}
                  />
                  <Link
                    to={`/destinos/${dest.slug}`}
                    aria-label={dest.name}
                    className="absolute inset-0 z-10"
                  />
                  {idx === 0 && tourFilter === 'Todos' && (
                    <span className="bg-neon-grad absolute left-3.5 top-3.5 z-20 rounded-full px-3 py-0.5 text-[11px] font-semibold text-white">
                      {lang === 'es' ? 'Más reservado' : 'Most booked'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleFavorite(dest.slug, dest.id)}
                    aria-pressed={saved}
                    className={`absolute right-2.5 top-2.5 z-20 grid h-8 w-8 place-items-center rounded-full bg-[#050712]/65 transition ${
                      saved ? 'text-[#ff6fae]' : 'text-[#f3f4fb] hover:text-[#ff6fae]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                  <div className="pointer-events-none relative z-10 px-4 pb-3.5">
                    <h3 className="font-sans text-[1.03rem] font-semibold text-[#f3f4fb]">
                      {dest.name}
                    </h3>
                    <p className="truncate border-b border-[#1b1f36] pb-3 text-xs text-[#c3c6dd]">
                      {dest.short_description}
                    </p>
                    <div className="mt-2.5 flex items-end justify-between text-xs text-[#a3a7c2]">
                      <span>
                        {lang === 'es' ? 'Desde' : 'From'}
                        <strong
                          className={`block text-sm font-semibold ${
                            idx % 3 === 1 || idx % 3 === 2 ? 'text-[#b061f5]' : 'text-[#5b95ff]'
                          }`}
                        >
                          {formatCOP(dest.price_cop)}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#f3f4fb]">
                        <Clock className="h-3.5 w-3.5 text-[#a78bfa]" />
                        {dest.duration}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* REGIONES + GASTRONOMÍA EN TEMA OSCURO */}
      <section className="pt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-2xl font-semibold text-[#f3f4fb]">
            {lang === 'es' ? '5 Regiones y Gastronomía de Colombia' : '5 Regions & Colombian Gastronomy'}
          </h2>
          <Link to="/gastronomia" className="text-xs font-medium text-[#a78bfa] hover:underline">
            {lang === 'es' ? 'Ver gastronomía ›' : 'See gastronomy ›'}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {regions.map((r) => (
            <Link
              key={r.id}
              to={`/destinos?region=${encodeURIComponent(r.name)}`}
              className="group relative h-40 overflow-hidden rounded-[14px] border border-[#22263f] bg-[#080b19] transition hover:border-[#6d4bd0]"
            >
              <img
                src={r.image_url}
                alt={r.name}
                loading="lazy"
                className="h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#03050f] via-[#03050f]/35 to-transparent" />
              <div className="absolute bottom-3 left-3.5 right-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#a78bfa]">
                  Región
                </span>
                <h3 className="font-display text-base font-bold text-white">{r.name}</h3>
              </div>
            </Link>
          ))}
        </div>

        {gastronomy.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gastronomy.map((dish) => (
              <Link
                key={dish.id}
                to="/gastronomia"
                className="flex items-center gap-3 rounded-[14px] border border-[#22263f] bg-[#090c1b] p-3 transition hover:border-[#6d4bd0]"
              >
                <img
                  src={dish.image_url}
                  alt={dish.name}
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5b95ff]">
                    <Utensils className="h-3 w-3" />
                    {dish.region}
                  </span>
                  <h4 className="truncate text-sm font-semibold text-[#f3f4fb]">{dish.name}</h4>
                  <p className="truncate text-xs text-[#a3a7c2]">{dish.origin}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 4 BENEFICIOS */}
      <section id="nosotros" className="panel-dark mt-10 grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-3.5">
          <span className="icon-ring h-14 w-14">
            <Car className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#f3f4fb]">
              {lang === 'es' ? 'Vehículos de alta gama' : 'High-end vehicles'}
            </h3>
            <p className="text-xs text-[#a3a7c2]">
              {lang === 'es' ? 'Cómodos, modernos y seguros.' : 'Comfortable, modern and safe.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <span className="icon-ring h-14 w-14">
            <UserCheck className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#f3f4fb]">
              {lang === 'es' ? 'Conductores profesionales' : 'Professional drivers'}
            </h3>
            <p className="text-xs text-[#a3a7c2]">
              {lang === 'es' ? 'Experiencia y trato premium.' : 'Experience and premium service.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <span className="icon-ring h-14 w-14">
            <Clock className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#f3f4fb]">
              {lang === 'es' ? 'Puntualidad garantizada' : 'Guaranteed punctuality'}
            </h3>
            <p className="text-xs text-[#a3a7c2]">
              {lang === 'es' ? 'Llegamos a tiempo, siempre.' : 'We arrive on time, always.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <span className="icon-ring h-14 w-14">
            <Headphones className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#f3f4fb]">
              {lang === 'es' ? 'Atención 24/7' : '24/7 support'}
            </h3>
            <p className="text-xs text-[#a3a7c2]">
              {lang === 'es' ? 'Estamos disponibles para ti.' : 'We are here for you.'}
            </p>
          </div>
        </div>
      </section>

      {/* BOTÓN MIS SOLICITUDES */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => setShowMine(true)}
          className="text-xs font-semibold text-[#a78bfa] hover:underline"
        >
          {lang === 'es' ? 'Mis solicitudes' : 'My requests'}
          {savedReqs.length > 0 ? ` (${savedReqs.length})` : ''}
        </button>
      </div>

      {/* MODAL DE SOLICITUD RÁPIDA */}
      {modalVehicle && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalVehicle(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[480px] rounded-[18px] border border-[#3a2f6e] bg-[#090c1b] p-6 text-[#f3f4fb] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setModalVehicle(null)}
              aria-label="Cerrar"
              className="absolute right-4 top-4 text-[#a3a7c2] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {preparedReq ? (
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {lang === 'es' ? 'Tu solicitud está lista' : 'Your request is ready'}
                </h3>
                <p className="mt-1 text-xs text-[#a3a7c2]">
                  {lang === 'es'
                    ? 'Envíala por WhatsApp para confirmar disponibilidad inmediata.'
                    : 'Send it on WhatsApp to confirm availability right away.'}
                </p>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
                  {preparedReq.summary.map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt className="text-[#a3a7c2]">{k}</dt>
                      <dd className="font-medium text-[#f3f4fb]">{v}</dd>
                    </React.Fragment>
                  ))}
                </dl>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href={buildWhatsAppUrl(
                      company.whatsapp,
                      `Hola, quiero solicitar:\n${preparedReq.summary.map(([k, v]) => `${k}: ${v}`).join('\n')}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary min-h-[42px] px-4 text-xs"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {lang === 'es' ? 'Abrir WhatsApp' : 'Open WhatsApp'}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = preparedReq.summary.map(([k, v]) => `${k}: ${v}`).join('\n');
                      navigator.clipboard?.writeText(txt).then(() => showToast('Copiado'));
                    }}
                    className="btn-outline min-h-[42px] px-4 text-xs"
                  >
                    {lang === 'es' ? 'Copiar texto' : 'Copy text'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePrepareRequest} className="space-y-3">
                <h3 className="font-display text-lg font-semibold">
                  {lang === 'es' ? 'Traslado' : 'Transfer'} · {modalVehicle.name}
                </h3>
                <p className="text-xs text-[#a3a7c2]">
                  {fromPlace} → {toPlace} · {travelDate} {travelTime} · {pax} pax
                </p>

                <div>
                  <label className="mb-1 block text-xs text-[#a3a7c2]">
                    {lang === 'es' ? 'Nombre completo' : 'Full name'}
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="input-field"
                    placeholder="Ej. Santiago Sandoval"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#a3a7c2]">
                    {lang === 'es' ? 'Teléfono o WhatsApp' : 'Phone or WhatsApp'}
                  </label>
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="input-field"
                    placeholder="+57 300 123 4567"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#a3a7c2]">
                    {lang === 'es' ? 'Hotel o dirección (opcional)' : 'Hotel or address (optional)'}
                  </label>
                  <input
                    type="text"
                    value={clientHotel}
                    onChange={(e) => setClientHotel(e.target.value)}
                    className="input-field"
                  />
                </div>

                {modalError && <p className="text-xs text-[#ff8a9b]">{modalError}</p>}

                <button type="submit" className="btn-primary w-full">
                  {lang === 'es' ? 'Preparar solicitud' : 'Prepare request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL MIS SOLICITUDES */}
      {showMine && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowMine(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[82vh] w-full max-w-[480px] overflow-auto rounded-[18px] border border-[#3a2f6e] bg-[#090c1b] p-6 text-[#f3f4fb]"
          >
            <button
              type="button"
              onClick={() => setShowMine(false)}
              aria-label="Cerrar"
              className="absolute right-4 top-4 text-[#a3a7c2] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-semibold">
              {lang === 'es' ? 'Mis solicitudes' : 'My requests'}
            </h3>
            {savedReqs.length === 0 ? (
              <p className="mt-3 text-xs text-[#a3a7c2]">
                {lang === 'es'
                  ? 'Todavía no has preparado solicitudes en este navegador.'
                  : 'You have not prepared any requests yet.'}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {savedReqs.map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#22263f] bg-[#0e1224] p-3 text-xs">
                    {r.summary.slice(0, 6).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-[#a3a7c2]">{k}: </span>
                        <b>{v}</b>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => deleteSavedReq(r.id)}
                      className="mt-2 font-semibold text-[#ff8a9b] hover:underline"
                    >
                      {lang === 'es' ? 'Eliminar' : 'Delete'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#a855f7] bg-[#1b2040] px-4 py-2 text-xs font-semibold text-white shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
