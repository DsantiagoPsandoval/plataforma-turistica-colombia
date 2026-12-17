import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  MapPin,
  Bus,
  Mail,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCompany } from '../context/CompanyContext';
import { api } from '../lib/api';
import { formatCOP, formatDateCO } from '../lib/formatters';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import type {
  Booking,
  CompanySettings,
  ContactMessage,
  DashboardStats,
  Destination,
  Vehicle,
} from '../types';

type Tab = 'dashboard' | 'bookings' | 'destinations' | 'vehicles' | 'messages' | 'settings';

const emptyDestination = {
  name: '',
  region: 'Caribe',
  location: '',
  short_description: '',
  description: '',
  duration: '2 días / 1 noche',
  price_cop: 450000,
  max_daily_capacity: 30,
  included_services_text: 'Transporte turístico climatizado\nSeguro de asistencia al viajero',
  highlights_text: '',
  image_url: '',
  featured: false,
  active: true,
};

const emptyVehicle = {
  name: '',
  vehicle_type: 'Van Ejecutiva',
  capacity: 10,
  description: '',
  features_text: 'Aire acondicionado\nSillas reclinables\nGPS',
  included_services_text: 'Conductor profesional certificado\nSOAT y pólizas vigentes',
  rate_cop: 580000,
  rate_unit: 'por recorrido',
  image_url: '',
  available: true,
  active: true,
};

export const AdminDashboardPage: React.FC = () => {
  const { token, user, loading: authLoading, logout } = useAuth();
  const { company, databaseMode, refreshConfig } = useCompany();

  const [tab, setTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settingsForm, setSettingsForm] = useState<CompanySettings>(company);

  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Destination modal/form state
  const [editingDestId, setEditingDestId] = useState<string | null>(null);
  const [destForm, setDestForm] = useState(emptyDestination);
  const [showDestForm, setShowDestForm] = useState(false);

  // Vehicle modal/form state
  const [editingVehId, setEditingVehId] = useState<string | null>(null);
  const [vehForm, setVehForm] = useState(emptyVehicle);
  const [showVehForm, setShowVehForm] = useState(false);

  const [uploading, setUploading] = useState(false);

  const notify = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const [dashRes, bookRes, destRes, vehRes, msgRes] = await Promise.all([
        api.adminDashboard(token),
        api.adminBookings(token),
        api.adminDestinations(token),
        api.adminVehicles(token),
        api.adminMessages(token),
      ]);
      setStats(dashRes.stats);
      setBookings(bookRes.bookings);
      setDestinations(destRes.destinations);
      setVehicles(vehRes.vehicles);
      setMessages(msgRes.messages);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error cargando datos del panel.');
    } finally {
      setLoadingData(false);
    }
  }, [token]);

  useEffect(() => {
    setSettingsForm(company);
  }, [company]);

  useEffect(() => {
    if (token && user) {
      loadAll();
    }
  }, [token, user, loadAll]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-slate-500">
        Verificando sesión administrativa...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleImageUpload = async (
    file: File | undefined,
    onUrl: (url: string) => void
  ) => {
    if (!file || !token) return;
    setUploading(true);
    try {
      const res = await api.adminUploadImage(token, file);
      onUrl(res.url);
      notify('ok', 'Fotografía subida correctamente.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error al subir la fotografía.');
    } finally {
      setUploading(false);
    }
  };

  const handleBookingStatus = async (id: string, status: string) => {
    try {
      await api.adminUpdateBookingStatus(token, id, status);
      notify('ok', `Reserva actualizada a "${status}".`);
      await loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo actualizar la reserva.');
    }
  };

  // --- DESTINATIONS CRUD ---
  const openCreateDest = () => {
    setEditingDestId(null);
    setDestForm(emptyDestination);
    setShowDestForm(true);
  };

  const openEditDest = (d: Destination) => {
    setEditingDestId(d.id);
    setDestForm({
      name: d.name,
      region: d.region,
      location: d.location,
      short_description: d.short_description,
      description: d.description,
      duration: d.duration,
      price_cop: Number(d.price_cop || 0),
      max_daily_capacity: Number(d.max_daily_capacity || 30),
      included_services_text: (d.included_services || []).join('\n'),
      highlights_text: (d.highlights || []).join('\n'),
      image_url: d.image_url,
      featured: d.featured,
      active: d.active,
    });
    setShowDestForm(true);
  };

  const saveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: destForm.name,
      region: destForm.region,
      location: destForm.location,
      short_description: destForm.short_description,
      description: destForm.description,
      duration: destForm.duration,
      price_cop: Number(destForm.price_cop),
      max_daily_capacity: Number(destForm.max_daily_capacity),
      included_services: destForm.included_services_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: destForm.highlights_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      image_url: destForm.image_url,
      featured: destForm.featured,
      active: destForm.active,
    };
    try {
      if (editingDestId) {
        await api.adminUpdateDestination(token, editingDestId, payload);
        notify('ok', 'Destino actualizado correctamente.');
      } else {
        await api.adminCreateDestination(token, payload);
        notify('ok', 'Destino creado correctamente.');
      }
      setShowDestForm(false);
      await loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando destino.');
    }
  };

  const deleteDestination = async (id: string, name: string) => {
    if (!window.confirm(`¿Eliminar el destino "${name}"?`)) return;
    try {
      await api.adminDeleteDestination(token, id);
      notify('ok', 'Destino eliminado.');
      await loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error eliminando destino.');
    }
  };

  // --- VEHICLES CRUD ---
  const openCreateVeh = () => {
    setEditingVehId(null);
    setVehForm(emptyVehicle);
    setShowVehForm(true);
  };

  const openEditVeh = (v: Vehicle) => {
    setEditingVehId(v.id);
    setVehForm({
      name: v.name,
      vehicle_type: v.vehicle_type,
      capacity: v.capacity,
      description: v.description,
      features_text: (v.features || []).join('\n'),
      included_services_text: (v.included_services || []).join('\n'),
      rate_cop: Number(v.rate_cop || 0),
      rate_unit: v.rate_unit || 'por recorrido',
      image_url: v.image_url,
      available: v.available,
      active: v.active,
    });
    setShowVehForm(true);
  };

  const saveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: vehForm.name,
      vehicle_type: vehForm.vehicle_type,
      capacity: Number(vehForm.capacity),
      description: vehForm.description,
      features: vehForm.features_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      included_services: vehForm.included_services_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      rate_cop: Number(vehForm.rate_cop),
      rate_unit: vehForm.rate_unit,
      image_url: vehForm.image_url,
      available: vehForm.available,
      active: vehForm.active,
    };
    try {
      if (editingVehId) {
        await api.adminUpdateVehicle(token, editingVehId, payload);
        notify('ok', 'Vehículo actualizado correctamente.');
      } else {
        await api.adminCreateVehicle(token, payload);
        notify('ok', 'Vehículo agregado correctamente.');
      }
      setShowVehForm(false);
      await loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando vehículo.');
    }
  };

  const deleteVehicle = async (id: string, name: string) => {
    if (!window.confirm(`¿Eliminar el vehículo "${name}"?`)) return;
    try {
      await api.adminDeleteVehicle(token, id);
      notify('ok', 'Vehículo eliminado.');
      await loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error eliminando vehículo.');
    }
  };

  // --- SETTINGS ---
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminUpdateSettings(token, settingsForm as unknown as Record<string, unknown>);
      await refreshConfig();
      notify('ok', 'Información de la empresa actualizada en toda la plataforma.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error actualizando configuración.');
    }
  };

  const updateMessageStatus = async (id: string, status: string) => {
    try {
      await api.adminUpdateMessageStatus(token, id, status);
      await loadAll();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error actualizando mensaje.');
    }
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ElementType; badge?: number }> = [
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'bookings', label: 'Reservas y Pagos', icon: CalendarCheck, badge: stats?.pending_bookings },
    { id: 'destinations', label: 'Destinos', icon: MapPin },
    { id: 'vehicles', label: 'Vehículos', icon: Bus },
    { id: 'messages', label: 'Mensajes', icon: Mail, badge: stats?.unread_messages },
    { id: 'settings', label: 'Empresa', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Admin */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-selva-100 px-3 py-1 text-xs font-bold text-selva-900">
            Base de datos: {databaseMode === 'supabase' ? 'Supabase PostgreSQL' : 'Modo Demo Local'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">
            Panel Administrativo
          </h1>
          <p className="text-xs text-slate-500">
            Sesión iniciada como <strong>{user.email}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAll}
            disabled={loadingData}
            className="btn-outline py-2 text-xs"
          >
            <RefreshCw className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-5 rounded-xl border p-3.5 text-sm font-semibold ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Navegación por pestañas */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'bg-selva-800 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
              {t.badge && t.badge > 0 ? (
                <span className="rounded-full bg-sol-500 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                  {t.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD */}
      {tab === 'dashboard' && stats && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Total reservas</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                {stats.total_bookings}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.pending_bookings} pendientes · {stats.paid_bookings} pagadas
              </p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Ingresos verificados (Wompi)</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700">
                {formatCOP(stats.verified_revenue_cop)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pendientes: {formatCOP(stats.pending_revenue_cop)}
              </p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Destinos activos</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-selva-800">
                {stats.active_destinations}/{stats.total_destinations}
              </p>
              <p className="mt-1 text-xs text-slate-500">Catálogo público</p>
            </div>
            <div className="card-surface p-5">
              <p className="text-xs font-semibold text-slate-500">Vehículos disponibles</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-selva-800">
                {stats.available_vehicles}/{stats.total_vehicles}
              </p>
              <p className="mt-1 text-xs text-slate-500">{stats.unread_messages} mensajes nuevos</p>
            </div>
          </div>

          <div className="card-surface p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">Últimas reservas</h2>
            {bookings.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Aún no se han registrado reservas.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4">Código</th>
                      <th className="py-2.5 pr-4">Cliente</th>
                      <th className="py-2.5 pr-4">Destino</th>
                      <th className="py-2.5 pr-4">Fecha</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.slice(0, 6).map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 pr-4 font-bold text-slate-900">{b.booking_code}</td>
                        <td className="py-3 pr-4">{b.customer_name}</td>
                        <td className="py-3 pr-4">{b.destination_name}</td>
                        <td className="py-3 pr-4">{formatDateCO(b.travel_date)}</td>
                        <td className="py-3 pr-4 font-bold">{formatCOP(b.total_amount_cop)}</td>
                        <td className="py-3">
                          <BookingStatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: RESERVAS Y PAGOS */}
      {tab === 'bookings' && (
        <div className="mt-8 space-y-4">
          {bookings.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-slate-500">
              No hay reservas registradas todavía.
            </div>
          ) : (
            bookings.map((b) => {
              const latestPayment = b.payments?.[0];
              return (
                <div key={b.id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-display text-lg font-bold text-slate-900">
                          {b.booking_code}
                        </span>
                        <BookingStatusBadge status={b.status} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-selva-800">
                        {b.destination_name} · {b.vehicle_name} ({b.passengers} pax)
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Viaje: <strong>{formatDateCO(b.travel_date)}</strong> · Cliente:{' '}
                        <strong>{b.customer_name}</strong> · {b.customer_phone} · {b.customer_email}
                      </p>
                      {b.notes && (
                        <p className="mt-1 text-xs italic text-slate-500">Notas: {b.notes}</p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-extrabold text-slate-900">
                        {formatCOP(b.total_amount_cop)}
                      </p>
                      {latestPayment ? (
                        <div className="mt-1 flex items-center justify-end gap-2 text-xs">
                          <span className="text-slate-500">{latestPayment.reference}</span>
                          <PaymentStatusBadge status={latestPayment.status} />
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-slate-400">Sin pago iniciado</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    {b.status !== 'confirmada' && b.status !== 'pagada' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b.id, 'confirmada')}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirmar solicitud
                      </button>
                    )}
                    {b.status !== 'cancelada' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b.id, 'cancelada')}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: DESTINOS */}
      {tab === 'destinations' && (
        <div className="mt-8 space-y-6">
          <div className="flex justify-end">
            <button type="button" onClick={openCreateDest} className="btn-primary text-xs">
              <Plus className="h-4 w-4" />
              Agregar destino
            </button>
          </div>

          {showDestForm && (
            <form onSubmit={saveDestination} className="card-surface space-y-4 p-6">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {editingDestId ? 'Editar destino' : 'Nuevo destino turístico'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={destForm.name}
                    onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Región *</label>
                  <select
                    value={destForm.region}
                    onChange={(e) => setDestForm({ ...destForm, region: e.target.value })}
                    className="input-field"
                  >
                    {['Caribe', 'Andina', 'Insular', 'Pacífica', 'Orinoquía', 'Amazonía'].map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Ubicación *</label>
                  <input
                    type="text"
                    required
                    value={destForm.location}
                    onChange={(e) => setDestForm({ ...destForm, location: e.target.value })}
                    className="input-field"
                    placeholder="Ej. Bolívar, Colombia"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Duración *</label>
                  <input
                    type="text"
                    required
                    value={destForm.duration}
                    onChange={(e) => setDestForm({ ...destForm, duration: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Precio por persona (COP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={destForm.price_cop}
                    onChange={(e) => setDestForm({ ...destForm, price_cop: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Cupo diario máximo
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={destForm.max_daily_capacity}
                    onChange={(e) =>
                      setDestForm({ ...destForm, max_daily_capacity: Number(e.target.value) })
                    }
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Fotografía (URL o subir archivo) *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      required
                      value={destForm.image_url}
                      onChange={(e) => setDestForm({ ...destForm, image_url: e.target.value })}
                      className="input-field flex-1"
                      placeholder="https://..."
                    />
                    <label className="btn-outline cursor-pointer py-2 text-xs">
                      <Upload className="h-4 w-4" />
                      {uploading ? 'Subiendo...' : 'Subir foto'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setDestForm((prev) => ({ ...prev, image_url: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Resumen corto *
                  </label>
                  <input
                    type="text"
                    required
                    value={destForm.short_description}
                    onChange={(e) => setDestForm({ ...destForm, short_description: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Descripción completa *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={destForm.description}
                    onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Servicios incluidos (uno por línea)
                  </label>
                  <textarea
                    rows={4}
                    value={destForm.included_services_text}
                    onChange={(e) =>
                      setDestForm({ ...destForm, included_services_text: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Puntos destacados (uno por línea)
                  </label>
                  <textarea
                    rows={4}
                    value={destForm.highlights_text}
                    onChange={(e) => setDestForm({ ...destForm, highlights_text: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={destForm.featured}
                    onChange={(e) => setDestForm({ ...destForm, featured: e.target.checked })}
                  />
                  Destacado en portada
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={destForm.active}
                    onChange={(e) => setDestForm({ ...destForm, active: e.target.checked })}
                  />
                  Visible al público
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-xs">
                  Guardar destino
                </button>
                <button
                  type="button"
                  onClick={() => setShowDestForm(false)}
                  className="btn-outline text-xs"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {destinations.map((d) => (
              <div key={d.id} className="card-surface flex gap-4 p-4">
                <img
                  src={d.image_url}
                  alt={d.name}
                  className="h-24 w-28 shrink-0 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-display text-base font-bold text-slate-900">
                      {d.name}
                    </h3>
                    <span className="text-xs font-extrabold text-selva-800">
                      {formatCOP(d.price_cop)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {d.region} · {d.duration} · {d.active ? 'Activo' : 'Oculto'}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditDest(d)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDestination(d.id, d.name)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: VEHÍCULOS */}
      {tab === 'vehicles' && (
        <div className="mt-8 space-y-6">
          <div className="flex justify-end">
            <button type="button" onClick={openCreateVeh} className="btn-primary text-xs">
              <Plus className="h-4 w-4" />
              Agregar vehículo
            </button>
          </div>

          {showVehForm && (
            <form onSubmit={saveVehicle} className="card-surface space-y-4 p-6">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {editingVehId ? 'Editar vehículo' : 'Nuevo vehículo turístico'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={vehForm.name}
                    onChange={(e) => setVehForm({ ...vehForm, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Tipo *</label>
                  <input
                    type="text"
                    required
                    value={vehForm.vehicle_type}
                    onChange={(e) => setVehForm({ ...vehForm, vehicle_type: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Capacidad (pasajeros) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    required
                    value={vehForm.capacity}
                    onChange={(e) => setVehForm({ ...vehForm, capacity: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Tarifa (COP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={vehForm.rate_cop}
                    onChange={(e) => setVehForm({ ...vehForm, rate_cop: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Fotografía (URL o subir archivo) *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      required
                      value={vehForm.image_url}
                      onChange={(e) => setVehForm({ ...vehForm, image_url: e.target.value })}
                      className="input-field flex-1"
                    />
                    <label className="btn-outline cursor-pointer py-2 text-xs">
                      <Upload className="h-4 w-4" />
                      {uploading ? 'Subiendo...' : 'Subir foto'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setVehForm((prev) => ({ ...prev, image_url: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Descripción *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={vehForm.description}
                    onChange={(e) => setVehForm({ ...vehForm, description: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Características (una por línea)
                  </label>
                  <textarea
                    rows={3}
                    value={vehForm.features_text}
                    onChange={(e) => setVehForm({ ...vehForm, features_text: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Servicios incluidos (uno por línea)
                  </label>
                  <textarea
                    rows={3}
                    value={vehForm.included_services_text}
                    onChange={(e) =>
                      setVehForm({ ...vehForm, included_services_text: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-6">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={vehForm.available}
                    onChange={(e) => setVehForm({ ...vehForm, available: e.target.checked })}
                  />
                  Disponible para reservas
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={vehForm.active}
                    onChange={(e) => setVehForm({ ...vehForm, active: e.target.checked })}
                  />
                  Visible al público
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-xs">
                  Guardar vehículo
                </button>
                <button
                  type="button"
                  onClick={() => setShowVehForm(false)}
                  className="btn-outline text-xs"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {vehicles.map((v) => (
              <div key={v.id} className="card-surface flex gap-4 p-4">
                <img
                  src={v.image_url}
                  alt={v.name}
                  className="h-24 w-28 shrink-0 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-display text-base font-bold text-slate-900">
                      {v.name}
                    </h3>
                    <span className="text-xs font-extrabold text-selva-800">
                      {formatCOP(v.rate_cop)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {v.capacity} pax · {v.available ? 'Disponible' : 'No disponible'}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditVeh(v)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteVehicle(v.id, v.name)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: MENSAJES */}
      {tab === 'messages' && (
        <div className="mt-8 space-y-4">
          {messages.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-slate-500">
              No hay mensajes de contacto todavía.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{m.subject}</h3>
                    <p className="text-xs text-slate-500">
                      {m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''} ·{' '}
                      {formatDateCO(m.created_at)}
                    </p>
                  </div>
                  <select
                    value={m.status}
                    onChange={(e) => updateMessageStatus(m.id, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
                  >
                    <option value="nuevo">Nuevo</option>
                    <option value="leido">Leído</option>
                    <option value="respondido">Respondido</option>
                  </select>
                </div>
                <p className="mt-3 text-sm text-slate-700">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 6: CONFIGURACIÓN DE EMPRESA */}
      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="card-surface mt-8 space-y-5 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Información editable de la empresa
          </h2>
          <p className="text-xs text-slate-500">
            Actualiza aquí el nombre comercial, contacto, WhatsApp, redes sociales y políticas de
            reserva reales de tu empresa turística.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Nombre comercial *
              </label>
              <input
                type="text"
                required
                value={settingsForm.trade_name}
                onChange={(e) => setSettingsForm({ ...settingsForm, trade_name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Eslogan *</label>
              <input
                type="text"
                required
                value={settingsForm.tagline}
                onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Teléfono *</label>
              <input
                type="text"
                required
                value={settingsForm.phone}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                WhatsApp (solo dígitos con código 57) *
              </label>
              <input
                type="text"
                required
                value={settingsForm.whatsapp}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                className="input-field"
                placeholder="573001234567"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Correo *</label>
              <input
                type="email"
                required
                value={settingsForm.email}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Ciudad *</label>
              <input
                type="text"
                required
                value={settingsForm.city}
                onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">Dirección *</label>
              <input
                type="text"
                required
                value={settingsForm.address}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Descripción de la empresa *
              </label>
              <textarea
                rows={3}
                required
                value={settingsForm.description}
                onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Condiciones de reserva *
              </label>
              <textarea
                rows={3}
                required
                value={settingsForm.booking_terms}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, booking_terms: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Instagram URL</label>
              <input
                type="text"
                value={settingsForm.social_instagram}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, social_instagram: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Facebook URL</label>
              <input
                type="text"
                value={settingsForm.social_facebook}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, social_facebook: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={settingsForm.is_demo_data}
              onChange={(e) => setSettingsForm({ ...settingsForm, is_demo_data: e.target.checked })}
            />
            Mostrar barra de aviso "Información de demostración" (desmarcar al ingresar datos reales)
          </label>

          <div>
            <button type="submit" className="btn-primary">
              Guardar cambios de empresa
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
