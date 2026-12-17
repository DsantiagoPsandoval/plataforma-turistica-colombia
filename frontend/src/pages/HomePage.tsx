import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  MessageCircle,
  ShieldCheck,
  Compass,
  Award,
  Headphones,
  CreditCard,
  Star,
  ChevronDown,
  MapPin,
  Phone,
  Mail,
  Mountain,
  Palmtree,
  Coffee,
  Landmark,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Destination, Vehicle } from '../types';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { DestinationCard } from '../components/DestinationCard';
import { VehicleCard } from '../components/VehicleCard';

const experiences = [
  {
    icon: Palmtree,
    title: 'Caribe y Playas Vírgenes',
    desc: 'Cartagena, Santa Marta, Parque Tayrona y San Andrés con traslados seguros y logística completa.',
    color: 'bg-caribe-50 text-caribe-700',
  },
  {
    icon: Coffee,
    title: 'Paisaje Cultural Cafetero',
    desc: 'Salento, Valle de Cocora y fincas tradicionales de café de origen colombiano.',
    color: 'bg-sol-50 text-sol-700',
  },
  {
    icon: Landmark,
    title: 'Pueblos Patrimonio',
    desc: 'Villa de Leyva, Barichara y Guatapé: historia, arquitectura colonial y gastronomía local.',
    color: 'bg-selva-50 text-selva-800',
  },
  {
    icon: Mountain,
    title: 'Aventura y Naturaleza',
    desc: 'Cañón del Chicamocha, San Gil y rutas de montaña en vehículos 4x4 y vans climatizadas.',
    color: 'bg-emerald-50 text-emerald-800',
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: 'Transporte Certificado y Seguro',
    desc: 'Vehículos modelo reciente con SOAT, pólizas contractuales y conductores profesionales de turismo.',
  },
  {
    icon: CreditCard,
    title: 'Pagos en Línea con Wompi',
    desc: 'Paga con PSE, tarjetas de crédito/débito, Nequi o Bancolombia con confirmación automática verificada.',
  },
  {
    icon: Compass,
    title: 'Rutas a la Medida',
    desc: 'Recorridos privados o grupales adaptados a tus fechas, número de pasajeros y ritmo de viaje.',
  },
  {
    icon: Headphones,
    title: 'Acompañamiento 24/7',
    desc: 'Atención directa por WhatsApp antes, durante y después de tu viaje por Colombia.',
  },
];

const testimonials = [
  {
    name: 'Camila Rodríguez',
    origin: 'Bogotá · Viaje al Eje Cafetero',
    text: 'La van ejecutiva estuvo impecable, puntual desde el primer día y el conductor nos recomendó los mejores miradores en Salento y Filandia. Todo el pago fue súper transparente.',
  },
  {
    name: 'Andrés Felipe Mejía',
    origin: 'Medellín · Circuito Cartagena y Tayrona',
    text: 'Reservamos para 12 personas de nuestra familia. La logística de traslados funcionó sin contratiempos y pudimos verificar nuestra reserva en línea al instante.',
  },
  {
    name: 'Laura & Carlos Gómez',
    origin: 'Cali · Escapada a Barichara y San Gil',
    text: 'Excelente atención por WhatsApp y mucha seguridad en carretera. Sin duda volveremos a viajar con ellos hacia Villa de Leyva.',
  },
];

const faqs = [
  {
    q: '¿Cómo funciona el proceso de reserva y pago en línea?',
    a: 'Seleccionas tu destino, fecha, cantidad de pasajeros y vehículo. Al enviar el formulario recibirás un código único de reserva (ej. COL-2026-XXXXXX) y podrás pagar de forma segura con PSE, tarjetas o Nequi mediante Wompi Colombia. La reserva pasa a estado Pagada únicamente tras verificación del servidor.',
  },
  {
    q: '¿Los vehículos incluyen conductor y pólizas de seguro?',
    a: 'Sí. Todos nuestros vehículos operan con conductor profesional certificado, SOAT vigente y pólizas de responsabilidad civil contractual y extracontractual para transporte especial de pasajeros.',
  },
  {
    q: '¿Puedo consultar el estado de mi reserva en cualquier momento?',
    a: 'Sí. En la sección "Consultar reserva" ingresas tu código de reserva y el correo electrónico registrado para ver el estado actualizado (Pendiente, Confirmada, Pagada o Cancelada) y el detalle de tu transacción.',
  },
  {
    q: '¿Organizan viajes para grupos grandes o empresas?',
    a: 'Sí, contamos con flota desde camionetas 4x4 para 4 personas hasta buses Gran Turismo de 40 pasajeros. También puedes escribirnos por WhatsApp para cotizaciones corporativas o itinerarios multidestino.',
  },
];

export const HomePage: React.FC = () => {
  const { company } = useCompany();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getDestinations({ featured: true }),
      api.getVehicles({ available: true }),
    ])
      .then(([destRes, vehRes]) => {
        if (!active) return;
        setDestinations(destRes.destinations.slice(0, 6));
        setVehicles(vehRes.vehicles.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroWaUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, quiero planear un recorrido turístico en Colombia.`
  );

  return (
    <div>
      {/* HERO PANORÁMICO */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0">
          <img
            src={company.hero_image_url}
            alt="Paisaje turístico de Colombia"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-selva-900/70 to-slate-950/40" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-sol-400/40 bg-sol-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sol-400 backdrop-blur-sm">
              <Compass className="h-3.5 w-3.5" />
              Turismo y Transporte Especial en Colombia
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Descubre la magia real de <span className="text-sol-400">Colombia</span> con total
              confianza
            </h1>

            <p className="mt-6 text-base leading-relaxed text-slate-200 sm:text-lg">
              {company.tagline}. Recorre Cartagena, Parque Tayrona, Medellín, Eje Cafetero, Villa de
              Leyva, Barichara y San Andrés en vehículos modernos con reserva inmediata y pago seguro
              en línea.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link to="/destinos" className="btn-accent px-6 py-3.5 text-sm">
                Explorar destinos
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/reservar" className="btn-primary border border-white/20 px-6 py-3.5 text-sm">
                <CalendarCheck className="h-4 w-4" />
                Reservar viaje
              </Link>
              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-600/90 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp directo
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-7 sm:max-w-lg">
              <div>
                <p className="font-display text-2xl font-bold text-sol-400">10+</p>
                <p className="text-xs text-slate-300">Destinos icónicos</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-sol-400">100%</p>
                <p className="text-xs text-slate-300">Flota asegurada</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-sol-400">Wompi</p>
                <p className="text-xs text-slate-300">PSE y tarjetas</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRESENTACIÓN DE LA EMPRESA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
              Sobre nosotros
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Viaja por Colombia con respaldo, puntualidad y calidez
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{company.description}</p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <Award className="h-5 w-5 text-sol-600" />
                <p className="mt-2 text-sm font-bold text-slate-900">Operación legal y segura</p>
                <p className="mt-1 text-xs text-slate-600">
                  Transporte especial de pasajeros con mantenimiento preventivo y pólizas al día.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <ShieldCheck className="h-5 w-5 text-selva-700" />
                <p className="mt-2 text-sm font-bold text-slate-900">Reservas verificadas</p>
                <p className="mt-1 text-xs text-slate-600">
                  Código único de seguimiento y pagos protegidos mediante pasarela colombiana Wompi.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=800&q=80"
              alt="Valle de Cocora en el Eje Cafetero"
              loading="lazy"
              className="h-64 w-full rounded-2xl object-cover shadow-soft"
            />
            <img
              src="https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=800&q=80"
              alt="Playas del Parque Tayrona"
              loading="lazy"
              className="mt-6 h-64 w-full rounded-2xl object-cover shadow-soft"
            />
          </div>
        </div>
      </section>

      {/* DESTINOS DESTACADOS */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
                Catálogo Colombia
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
                Destinos destacados
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Desde el Caribe amurallado hasta los paisajes cafeteros y pueblos patrimonio.
              </p>
            </div>
            <Link to="/destinos" className="btn-outline shrink-0">
              Ver todos los destinos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-slate-100" />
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

      {/* EXPERIENCIAS TURÍSTICAS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
            Experiencias turísticas
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Cada región de Colombia, una historia inolvidable
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {experiences.map((exp) => {
            const Icon = exp.icon;
            return (
              <div key={exp.title} className="card-surface p-6 hover:-translate-y-1">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${exp.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{exp.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{exp.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* VEHÍCULOS DISPONIBLES */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
                Flota de transporte especial
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
                Vehículos disponibles para tu viaje
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Elige el vehículo ideal según el tamaño de tu grupo, con comodidad, aire acondicionado y
                conductor certificado.
              </p>
            </div>
            <Link to="/vehiculos" className="btn-outline shrink-0">
              Ver toda la flota
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </div>
      </section>

      {/* BENEFICIOS DE VIAJAR CON NOSOTROS */}
      <section className="bg-selva-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-sol-400">
              ¿Por qué elegirnos?
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Seguridad, transparencia y servicio de principio a fin
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sol-500/20 text-sol-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-selva-100/80">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIOS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
            Testimonios
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Experiencias de viajeros en Colombia
          </h2>
          {company.is_demo_data && (
            <p className="mt-2 text-xs text-slate-500">
              Testimonios ilustrativos de demostración — reemplázalos con reseñas reales de tus clientes.
            </p>
          )}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="card-surface flex flex-col p-6">
              <div className="flex gap-1 text-sol-500">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">“{t.text}”</p>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.origin}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PREGUNTAS FRECUENTES */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
              Resuelve tus dudas
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Preguntas frecuentes
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="overflow-hidden rounded-2xl border border-slate-200 bg-arena/60">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 transition hover:bg-slate-50"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-selva-700 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200/70 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA CONTACTO FINAL */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-selva-800 via-selva-900 to-slate-950 p-8 text-white shadow-elevated sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                ¿Listo para tu próximo recorrido por Colombia?
              </h2>
              <p className="mt-3 max-w-xl text-sm text-selva-100/90 sm:text-base">
                Reserva en minutos con tarifa clara o escríbenos directamente por WhatsApp para diseñar
                tu itinerario personalizado.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/reservar" className="btn-accent">
                  <CalendarCheck className="h-4 w-4" />
                  Reservar ahora
                </Link>
                <a
                  href={heroWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hablar por WhatsApp
                </a>
                <Link
                  to="/contacto"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Formulario de contacto
                </Link>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm">
              <p className="flex items-center gap-2.5 text-selva-100">
                <Phone className="h-4 w-4 text-sol-400" />
                {company.phone}
              </p>
              <p className="flex items-center gap-2.5 text-selva-100">
                <Mail className="h-4 w-4 text-sol-400" />
                <span className="break-all">{company.email}</span>
              </p>
              <p className="flex items-start gap-2.5 text-selva-100">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sol-400" />
                <span>{company.city}</span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
