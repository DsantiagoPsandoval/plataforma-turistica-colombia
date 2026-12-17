import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Mail, MessageCircle } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';
import { useLang } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { company } = useCompany();
  const { lang } = useLang();
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  return (
    <footer className="mt-12 pb-8">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6">
        <div
          className="flex flex-wrap items-center justify-between gap-6 rounded-[18px] border border-[#47307f] p-6 sm:p-7"
          style={{
            background: 'radial-gradient(120% 140% at 30% 100%, #24124d, #0a0c20 60%)',
          }}
        >
          <div>
            <h2 className="font-display text-xl font-semibold text-[#f3f4fb] sm:text-2xl">
              {lang === 'es' ? '¿Listo para conocer Colombia?' : 'Ready to discover Colombia?'}
            </h2>
            <p className="mt-1 text-sm text-[#d3d5ea]">
              {lang === 'es'
                ? 'Reserva ahora y vive una experiencia única sin límites.'
                : 'Book now and enjoy a unique experience without limits.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopy('WhatsApp', company.phone)}
            className="flex items-center gap-3 text-left text-sm transition hover:opacity-90"
          >
            <MessageCircle className="h-7 w-7 shrink-0 text-[#35d366]" />
            <span>
              <span className="block font-medium text-[#f3f4fb]">{company.phone}</span>
              <small className="block text-xs text-[#a3a7c2]">
                {copied === 'WhatsApp' ? (lang === 'es' ? '¡Copiado!' : 'Copied!') : 'WhatsApp'}
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy('Email', company.email)}
            className="flex items-center gap-3 text-left text-sm transition hover:opacity-90"
          >
            <Mail className="h-7 w-7 shrink-0 text-[#a78bfa]" />
            <span>
              <span className="block font-medium text-[#f3f4fb]">{company.email}</span>
              <small className="block text-xs text-[#a3a7c2]">
                {copied === 'Email'
                  ? lang === 'es'
                    ? '¡Copiado!'
                    : 'Copied!'
                  : lang === 'es'
                    ? 'Escríbenos'
                    : 'Write to us'}
              </small>
            </span>
          </button>

          <Link to="/destinos" className="flex items-center gap-3 text-left text-sm transition hover:opacity-90">
            <Globe className="h-7 w-7 shrink-0 text-[#a78bfa]" />
            <span>
              <span className="block font-medium text-[#f3f4fb]">20 Destinos · 5 Regiones</span>
              <small className="block text-xs text-[#a3a7c2]">
                {lang === 'es' ? 'Explorar catálogo' : 'Explore catalog'}
              </small>
            </span>
          </Link>

          <Link to="/reservar" className="btn-primary min-h-[50px] px-7">
            <span>{lang === 'es' ? 'Reservar ahora' : 'Book now'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#a3a7c2]">
          <span>
            © {new Date().getFullYear()} Colombia ·{' '}
            {lang === 'es' ? 'Experiencias que te mueven' : 'Experiences that move you'}
          </span>
          <div className="flex flex-wrap gap-4">
            <Link to="/destinos" className="hover:text-[#a78bfa]">
              {lang === 'es' ? 'Destinos' : 'Destinations'}
            </Link>
            <Link to="/experiencias" className="hover:text-[#a78bfa]">
              {lang === 'es' ? 'Experiencias' : 'Experiences'}
            </Link>
            <Link to="/gastronomia" className="hover:text-[#a78bfa]">
              {lang === 'es' ? 'Gastronomía' : 'Gastronomy'}
            </Link>
            <Link to="/consultar-reserva" className="hover:text-[#a78bfa]">
              {lang === 'es' ? 'Consultar reserva' : 'Check booking'}
            </Link>
            <Link to="/admin" className="text-[#a78bfa] hover:underline">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
