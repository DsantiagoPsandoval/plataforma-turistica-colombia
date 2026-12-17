import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Compass, Menu, X, CalendarCheck, ShieldCheck, MessageCircle } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

const navLinks = [
  { to: '/', label: 'Inicio' },
  { to: '/destinos', label: 'Destinos' },
  { to: '/vehiculos', label: 'Vehículos' },
  { to: '/consultar-reserva', label: 'Consultar reserva' },
  { to: '/contacto', label: 'Contacto' },
];

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { company } = useCompany();

  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, quiero información sobre recorridos turísticos en Colombia.`
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      {company.is_demo_data && (
        <div className="bg-selva-900 px-4 py-1.5 text-center text-xs font-medium text-selva-100">
          Información comercial de demostración — Personaliza nombre, logotipo, contacto y precios en el{' '}
          <Link to="/admin" className="underline decoration-sol-400 underline-offset-2 hover:text-sol-400">
            Panel Administrativo
          </Link>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
          {company.logo_url ? (
            <img
              src={company.logo_url}
              alt={company.trade_name}
              className="h-10 w-10 rounded-xl object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-selva-800 text-sol-400 shadow-sm transition group-hover:scale-105">
              <Compass className="h-6 w-6" />
            </div>
          )}
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-slate-900">
              {company.trade_name}
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-selva-700">
              Turismo &amp; Transporte Colombia
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-selva-50 text-selva-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <Link to="/reservar" className="btn-primary py-2.5">
            <CalendarCheck className="h-4 w-4" />
            Reservar viaje
          </Link>
          <Link
            to="/admin"
            title="Panel Administrativo"
            className="rounded-xl p-2.5 text-slate-400 transition hover:bg-slate-100 hover:text-selva-800"
          >
            <ShieldCheck className="h-5 w-5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Abrir menú de navegación"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-semibold ${
                    isActive ? 'bg-selva-50 text-selva-800' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <Link
                to="/reservar"
                onClick={() => setOpen(false)}
                className="btn-primary py-3"
              >
                Reservar
              </Link>
            </div>
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600"
            >
              <ShieldCheck className="h-4 w-4" />
              Acceso Administrativo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
