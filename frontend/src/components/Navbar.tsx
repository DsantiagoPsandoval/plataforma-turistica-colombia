import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Globe, Heart, Menu, ShieldCheck, X } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useLang } from '../context/LanguageContext';

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [langMenu, setLangMenu] = useState(false);
  const { count: favCount } = useFavorites();
  const { lang, setLang } = useLang();

  const navLinks = [
    { to: '/', label: lang === 'es' ? 'Inicio' : 'Home' },
    { to: '/destinos', label: lang === 'es' ? 'Destinos' : 'Destinations' },
    { to: '/experiencias', label: lang === 'es' ? 'Experiencias' : 'Experiences' },
    { to: '/gastronomia', label: lang === 'es' ? 'Gastronomía' : 'Gastronomy' },
    { to: '/cultura', label: lang === 'es' ? 'Cultura' : 'Culture' },
    { to: '/vehiculos', label: lang === 'es' ? 'Flota' : 'Fleet' },
    { to: '/contacto', label: lang === 'es' ? 'Contacto' : 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#03050f]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1216px] items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="mr-auto flex flex-col leading-none" onClick={() => setOpen(false)}>
          <b className="font-display text-[1.45rem] font-bold tracking-wide text-[#f3f4fb] sm:text-[1.65rem]">
            COLOMBIA
          </b>
          <small className="mt-1 hidden text-[0.55rem] font-medium uppercase tracking-[0.17em] text-[#a3a7c2] sm:block">
            {lang === 'es' ? 'Experiencias que te mueven' : 'Experiences that move you'}
          </small>
        </Link>

        <nav className="mr-auto hidden items-center gap-7 lg:flex" aria-label="Navegación principal">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1.5 text-[0.92rem] font-medium transition ${
                  isActive ? 'text-[#8fa2ff]' : 'text-[#d9dbee] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#8fa2ff]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Favoritos */}
          <Link
            to="/favoritos"
            title={lang === 'es' ? 'Favoritos' : 'Favorites'}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#22263f] text-[#d9dbee] transition hover:border-[#a78bfa] hover:text-[#ff6fae]"
          >
            <Heart className="h-4 w-4" />
            {favCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#c04cf0] text-[10px] font-bold text-white">
                {favCount}
              </span>
            )}
          </Link>

          {/* Selector ES / EN */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenu((v) => !v)}
              aria-haspopup="true"
              aria-expanded={langMenu}
              className="inline-flex items-center gap-2 rounded-full border border-[#22263f] px-3.5 py-2 text-xs font-semibold text-[#f3f4fb] transition hover:border-[#a78bfa]"
            >
              <Globe className="h-4 w-4 text-[#a78bfa]" />
              <span>{lang.toUpperCase()}</span>
            </button>
            {langMenu && (
              <ul className="absolute right-0 top-[calc(100%+6px)] min-w-[130px] rounded-xl border border-[#22263f] bg-[#0e1224] p-1.5 shadow-xl">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setLang('es');
                      setLangMenu(false);
                    }}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-[#1a1f3a] ${
                      lang === 'es' ? 'text-[#8fa2ff]' : 'text-[#f3f4fb]'
                    }`}
                  >
                    Español
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setLang('en');
                      setLangMenu(false);
                    }}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-[#1a1f3a] ${
                      lang === 'en' ? 'text-[#8fa2ff]' : 'text-[#f3f4fb]'
                    }`}
                  >
                    English
                  </button>
                </li>
              </ul>
            )}
          </div>

          {/* Botón Reservar ahora con borde violeta */}
          <Link
            to="/reservar"
            className="hidden items-center gap-2 rounded-full border border-[#6d3fb8] px-4 py-2 text-xs font-semibold text-[#f3f4fb] transition hover:border-[#a78bfa] hover:bg-[#6d3fb8]/20 sm:inline-flex"
          >
            <span>{lang === 'es' ? 'Reservar ahora' : 'Book now'}</span>
            <ArrowRight className="h-4 w-4 text-[#a78bfa]" />
          </Link>

          <Link
            to="/admin"
            title="Panel Administrativo"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-[#22263f] text-[#a3a7c2] transition hover:border-[#a78bfa] hover:text-white lg:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#22263f] text-[#f3f4fb] lg:hidden"
            aria-label="Menú"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-b border-[#22263f] bg-[#060919] px-5 pb-5 pt-2 lg:hidden">
          <div className="flex flex-col">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `py-3 text-sm font-medium ${isActive ? 'text-[#8fa2ff]' : 'text-[#d9dbee]'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex gap-2 border-t border-[#22263f] pt-3">
              <Link to="/reservar" onClick={() => setOpen(false)} className="btn-primary flex-1 py-2.5 text-xs">
                {lang === 'es' ? 'Reservar ahora' : 'Book now'}
              </Link>
              <Link to="/admin" onClick={() => setOpen(false)} className="btn-outline px-4 py-2.5 text-xs">
                Admin
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
