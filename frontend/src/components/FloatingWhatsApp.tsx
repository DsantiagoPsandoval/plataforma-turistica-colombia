import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const FloatingWhatsApp: React.FC = () => {
  const { company } = useCompany();
  const url = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, me gustaría recibir asesoría sobre destinos, precios o reservas.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-elevated transition-all duration-200 hover:scale-105 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
