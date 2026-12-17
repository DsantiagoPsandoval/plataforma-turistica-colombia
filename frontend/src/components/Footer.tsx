import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const Footer: React.FC = () => {
  const { company } = useCompany();

  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, deseo cotizar un viaje o transporte turístico en Colombia.`
  );

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Marca */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-selva-800 text-sol-400">
                <Compass className="h-6 w-6" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                {company.trade_name}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">{company.description}</p>
            {company.rnt_notice && (
              <p className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-400">
                {company.rnt_notice}
              </p>
            )}
          </div>

          {/* Navegación */}
          <div>
            <h4 className="font-sans text-sm font-bold uppercase tracking-wider text-white">
              Explora
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/destinos" className="transition hover:text-sol-400">
                  Destinos en Colombia (20)
                </Link>
              </li>
              <li>
                <Link to="/experiencias" className="transition hover:text-sol-400">
                  Experiencias turísticas
                </Link>
              </li>
              <li>
                <Link to="/gastronomia" className="transition hover:text-sol-400">
                  Gastronomía colombiana
                </Link>
              </li>
              <li>
                <Link to="/cultura" className="transition hover:text-sol-400">
                  Cultura y tradiciones
                </Link>
              </li>
              <li>
                <Link to="/vehiculos" className="transition hover:text-sol-400">
                  Transporte turístico
                </Link>
              </li>
              <li>
                <Link to="/favoritos" className="transition hover:text-sol-400">
                  Mis favoritos
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="transition hover:text-sol-400">
                  Contacto
                </Link>
              </li>
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Panel Administrativo
                </Link>
              </li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="font-sans text-sm font-bold uppercase tracking-wider text-white">
              Contacto directo
            </h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sol-400" />
                <span>{company.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sol-400" />
                <a href={`mailto:${company.email}`} className="break-all hover:text-white">
                  {company.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sol-400" />
                <span>
                  {company.address} — {company.city}
                </span>
              </li>
              <li className="pt-1">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Atención por WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Pagos y Redes */}
          <div>
            <h4 className="font-sans text-sm font-bold uppercase tracking-wider text-white">
              Pagos seguros en Colombia
            </h4>
            <p className="mt-4 text-sm text-slate-400">
              Procesamiento respaldado por <strong className="text-white">Wompi Colombia</strong> con
              confirmación automática verificada en servidor.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['PSE', 'Visa', 'Mastercard', 'Nequi', 'Bancolombia'].map((method) => (
                <span
                  key={method}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200"
                >
                  <CreditCard className="h-3 w-3 text-sol-400" />
                  {method}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
              {company.social_instagram && (
                <a
                  href={company.social_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-sol-400"
                >
                  Instagram
                </a>
              )}
              {company.social_facebook && (
                <a
                  href={company.social_facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-sol-400"
                >
                  Facebook
                </a>
              )}
              {company.social_tiktok && (
                <a
                  href={company.social_tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-sol-400"
                >
                  TikTok
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {company.trade_name}. Todos los derechos reservados.
          </p>
          <p>Turismo responsable en Colombia · Nunca almacenamos datos de tarjetas bancarias.</p>
        </div>
      </div>
    </footer>
  );
};
