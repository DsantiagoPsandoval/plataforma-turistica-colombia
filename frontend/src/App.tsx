import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CompanyProvider } from './context/CompanyContext';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { GastronomyPage } from './pages/GastronomyPage';
import { CulturePage } from './pages/CulturePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { BookingPage } from './pages/BookingPage';
import { BookingStatusPage } from './pages/BookingStatusPage';
import { PaymentResultPage } from './pages/PaymentResultPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div className="dark-harmonize flex min-h-screen flex-col bg-[#03050f] text-[#f3f4fb]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      {!isAdmin && <FloatingWhatsApp />}
    </div>
  );
};

export function App() {
  const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

  return (
    <BrowserRouter basename={baseUrl}>
      <LanguageProvider>
        <CompanyProvider>
          <AuthProvider>
            <FavoritesProvider>
              <ScrollToTop />
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/destinos" element={<DestinationsPage />} />
                  <Route path="/destinos/:slug" element={<DestinationDetailPage />} />
                  <Route path="/experiencias" element={<ExperiencesPage />} />
                  <Route path="/gastronomia" element={<GastronomyPage />} />
                  <Route path="/cultura" element={<CulturePage />} />
                  <Route path="/favoritos" element={<FavoritesPage />} />
                  <Route path="/vehiculos" element={<VehiclesPage />} />
                  <Route path="/reservar" element={<BookingPage />} />
                  <Route path="/consultar-reserva" element={<BookingStatusPage />} />
                  <Route path="/pago/resultado" element={<PaymentResultPage />} />
                  <Route path="/contacto" element={<ContactPage />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Layout>
            </FavoritesProvider>
          </AuthProvider>
        </CompanyProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
