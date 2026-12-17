import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';
import type { CompanySettings, PaymentGatewayStatus } from '../types';

interface CompanyContextValue {
  company: CompanySettings;
  gateway: PaymentGatewayStatus;
  databaseMode: string;
  loading: boolean;
  refreshConfig: () => Promise<void>;
}

const fallbackCompany: CompanySettings = {
  id: 1,
  trade_name: 'Rutas de Colombia (Demo)',
  tagline: 'Turismo, transporte especial y experiencias auténticas por toda Colombia',
  logo_url: '',
  description:
    'Información de demostración editable desde el panel administrativo. Operamos recorridos turísticos y transporte especial por toda Colombia.',
  is_demo_data: true,
  phone: '+57 300 000 0000',
  whatsapp: '573000000000',
  email: 'reservas@rutasdecolombia-demo.com.co',
  address: 'Dirección de demostración — Editar en Panel Administrativo',
  city: 'Bogotá D.C., Colombia',
  rnt_notice: 'Información de demostración — Editable desde el panel administrativo.',
  social_instagram: 'https://instagram.com',
  social_facebook: 'https://facebook.com',
  social_tiktok: 'https://tiktok.com',
  social_youtube: '',
  booking_terms:
    'Las reservas quedan sujetas a confirmación de pago verificado por pasarela Wompi o aprobación administrativa.',
  hero_image_url:
    'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1920&q=85',
};

const fallbackGateway: PaymentGatewayStatus = {
  provider: 'wompi',
  environment: 'unconfigured',
  checkout_configured: false,
  webhook_configured: false,
  supported_methods: ['PSE', 'Tarjetas de crédito y débito', 'Nequi', 'Botón Bancolombia'],
};

const CompanyContext = createContext<CompanyContextValue>({
  company: fallbackCompany,
  gateway: fallbackGateway,
  databaseMode: 'local_demo',
  loading: true,
  refreshConfig: async () => {},
});

export const CompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [company, setCompany] = useState<CompanySettings>(fallbackCompany);
  const [gateway, setGateway] = useState<PaymentGatewayStatus>(fallbackGateway);
  const [databaseMode, setDatabaseMode] = useState<string>('local_demo');
  const [loading, setLoading] = useState<boolean>(true);

  const refreshConfig = useCallback(async () => {
    try {
      const data = await api.getConfig();
      if (data.company) setCompany(data.company);
      if (data.payment_gateway) setGateway(data.payment_gateway);
      if (data.database_mode) setDatabaseMode(data.database_mode);
      if (data.company?.trade_name) {
        document.title = `${data.company.trade_name} | Turismo y Transporte Especial en Colombia`;
      }
    } catch {
      // Mantiene fallback en caso de carga inicial offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  return (
    <CompanyContext.Provider value={{ company, gateway, databaseMode, loading, refreshConfig }}>
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => useContext(CompanyContext);
