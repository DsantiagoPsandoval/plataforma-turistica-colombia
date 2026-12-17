import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Compass, Menu, X, Heart, ShieldCheck, Bus } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';
import { useFavorites } from '../context/FavoritesContext';

const navLinks = [
  { to: '/', label: 'Inicio' },
  { to: '/destinos', label: 'Destinos' },
  { to: '/experiencias', label: 'Experiencias' },
  { to: '/gastronomia', label: 'Gastronomía' },
  { to: '/cultura', label: 'Cultura' },
  { to: '/contacto', label: 'Contacto' },
];

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { company } = useCompany();
  const { count: favCount } = useFavorites();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
          {company.logo_url ? (
            <img
              src={company.logo_url}
              alt={company.trade_name}
              className="h-10 w-10 rounded-xl object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-selva-700 text-sol-500 shadow-sm transition group-hover:scale-105">
              <Compass className="h-6 w-6" />
            </div>
          )}
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-azul-800">
              Colombia Turismo
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-widest text-selva-700">
              Un destino por descubrir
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
                    ? 'bg-selva-50 text-selva-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-azul-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/favoritos"
            title="Mis destinos favoritos"
            className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Heart className="h-4 w-4" />
            {favCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                {favCount}
              </span>
            )}
          </Link>

          <Link
            to="/vehiculos"
            className="inline-flex items-center gap-1.5 rounded-xl border border-azul-100 bg-azul-50 px-3.5 py-2.5 text-xs font-bold text-azul-800 transition hover:bg-azul-100"
          >
            <Bus className="h-4 w-4" />
            Transporte
          </Link>

          <Link to="/destinos" className="btn-primary bg-selva-700 py-2.5 text-xs hover:bg-selva-800">
            Explorar destinos
          </Link>

          <Link
            to="/admin"
            title="Panel Administrativo"
            className="rounded-xl p-2.5 text-slate-400 transition hover:bg-slate-100 hover:text-azul-800"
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
                    isActive ? 'bg-selva-50 text-selva-700' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Link
                to="/favoritos"
                onClick={() => setOpen(false)}
                className="btn-outline py-2.5 text-xs"
              >
                <Heart className="h-4 w-4 text-rose-600" />
                Favoritos ({favCount})
              </Link>
              <Link
                to="/vehiculos"
                onClick={() => setOpen(false)}
                className="btn-outline py-2.5 text-xs"
              >
                <Bus className="h-4 w-4 text-azul-800" />
                Transporte
              </Link>
            </div>
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600"
            >
              <ShieldCheck className="h-4 w-4" />
              Panel Administrativo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
