import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  AlertTriangle,
  MessageCircle,
  ShieldCheck,
  Users,
  Search,
  Lock,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { Booking, Destination, Vehicle } from '../types';
import { formatCOP, formatDateCO, getTodayISO } from '../lib/formatters';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { company, gateway } = useCompany();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [destinationId, setDestinationId] = useState(searchParams.get('destino') || '');
  const [vehicleId, setVehicleId] = useState(searchParams.get('vehiculo') || '');
  const [travelDate, setTravelDate] = useState('');
  const [passengers, setPassengers] = useState(2);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `bk-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  const [initiatingPayment, setInitiatingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [unconfiguredPaymentInfo, setUnconfiguredPaymentInfo] = useState<{
    reference: string;
    amount_cop: number;
    status: 'pendiente' | 'aprobado' | 'rechazado' | 'expirado';
    notice: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getDestinations(), api.getVehicles({ available: true })])
      .then(([destRes, vehRes]) => {
        if (!active) return;
        setDestinations(destRes.destinations);
        setVehicles(vehRes.vehicles);
        if (!destinationId && destRes.destinations.length > 0) {
          setDestinationId(destRes.destinations[0].id);
        }
        if (!vehicleId && vehRes.vehicles.length > 0) {
          setVehicleId(vehRes.vehicles[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.id === destinationId) || null,
    [destinations, destinationId]
  );

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === vehicleId) || null,
    [vehicles, vehicleId]
  );

  const pricing = useMemo(() => {
    const destPrice = Number(selectedDestination?.price_cop || 0);
    const vehRate = Number(selectedVehicle?.rate_cop || 0);
    const destSub = destPrice * passengers;
    const total = destSub + vehRate;
    return { destPrice, destSub, vehRate, total };
  }, [selectedDestination, selectedVehicle, passengers]);

  const capacityExceeded = Boolean(selectedVehicle && passengers > selectedVehicle.capacity);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!destinationId || !vehicleId) {
      setError('Selecciona un destino y un vehículo disponible.');
      return;
    }
    if (!travelDate || travelDate < getTodayISO()) {
      setFieldErrors({ travel_date: 'Selecciona una fecha igual o posterior a hoy.' });
      return;
    }
    if (capacityExceeded) {
      setError(
        `El vehículo seleccionado admite máximo ${selectedVehicle?.capacity} pasajeros. Elige un vehículo con mayor capacidad.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createBooking({
        destination_id: destinationId,
        vehicle_id: vehicleId,
        travel_date: travelDate,
        passengers,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        notes,
        idempotency_key: idempotencyKey,
      });
      setCreatedBooking(res.booking);
      setUnconfiguredPaymentInfo(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.details) {
          const mapped: Record<string, string> = {};
          err.details.forEach((d) => {
            mapped[d.field] = d.message;
          });
          setFieldErrors(mapped);
        }
      } else {
        setError('No fue posible registrar tu reserva. Intenta nuevamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayWithWompi = async () => {
    if (!createdBooking) return;
    setPaymentError('');
    setInitiatingPayment(true);
    try {
      const res = await api.initiatePayment(
        createdBooking.booking_code,
        createdBooking.customer_email
      );
      if (res.checkout_ready && res.checkout_url) {
        window.location.href = res.checkout_url;
        return;
      }
      setUnconfiguredPaymentInfo({
        reference: res.payment.reference,
        amount_cop: res.payment.amount_cop,
        status: res.payment.status,
        notice:
          res.notice ||
          'Modo de pruebas sin credenciales Wompi. La transacción queda en estado pendiente.',
      });
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'No se pudo iniciar el proceso de pago.'
      );
    } finally {
      setInitiatingPayment(false);
    }
  };

  const resetForNewBooking = () => {
    setCreatedBooking(null);
    setUnconfiguredPaymentInfo(null);
    setPaymentError('');
    setIdempotencyKey(
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `bk-${Date.now()}-${Math.random().toString(36).slice(2)}`
    );
  };

  if (createdBooking) {
    const waUrl = buildWhatsAppUrl(
      company.whatsapp,
      `Hola ${company.trade_name}, acabo de crear la reserva ${createdBooking.booking_code} para ${createdBooking.destination_name} el ${createdBooking.travel_date} (${createdBooking.passengers} pasajeros).`
    );

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card-surface overflow-hidden">
          <div className="bg-selva-900 px-6 py-8 text-white sm:px-8">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-sol-400" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-sol-400">
                  Reserva registrada
                </p>
                <h1 className="font-display text-2xl font-bold sm:text-3xl">
                  Código: {createdBooking.booking_code}
                </h1>
              </div>
            </div>
            <p className="mt-3 text-sm text-selva-100">
              Guarda este código junto con tu correo electrónico ({createdBooking.customer_email})
              para consultar el estado de tu reserva en cualquier momento.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <span className="text-sm font-semibold text-slate-600">Estado de la reserva</span>
              <BookingStatusBadge status={createdBooking.status} />
            </div>

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Destino</dt>
                <dd className="font-bold text-slate-900">{createdBooking.destination_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Fecha del viaje</dt>
                <dd className="font-bold text-slate-900">
                  {formatDateCO(createdBooking.travel_date)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Vehículo</dt>
                <dd className="font-bold text-slate-900">{createdBooking.vehicle_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Pasajeros</dt>
                <dd className="font-bold text-slate-900">{createdBooking.passengers} personas</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Titular</dt>
                <dd className="font-semibold text-slate-800">{createdBooking.customer_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Teléfono</dt>
                <dd className="font-semibold text-slate-800">{createdBooking.customer_phone}</dd>
              </div>
            </dl>

            <div className="rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Recorrido ({createdBooking.passengers} pax)</span>
                <span>{formatCOP(createdBooking.destination_subtotal_cop)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-slate-600">
                <span>Transporte ({createdBooking.vehicle_name})</span>
                <span>{formatCOP(createdBooking.vehicle_subtotal_cop)}</span>
              </div>
              <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-selva-800">
                <span>Total a pagar (COP)</span>
                <span>{formatCOP(createdBooking.total_amount_cop)}</span>
              </div>
            </div>

            {/* PAGO EN LÍNEA WOMPI */}
            <div className="rounded-2xl border border-selva-200 bg-selva-50/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-sans text-sm font-bold text-selva-900">
                  <Lock className="h-4 w-4 text-selva-700" />
                  Pago seguro en línea — Wompi Colombia
                </h2>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-selva-800">
                  {gateway.checkout_configured
                    ? gateway.environment === 'production'
                      ? 'Producción'
                      : 'Wompi Sandbox'
                    : 'Modo de pruebas sin credenciales'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Acepta PSE, tarjetas de crédito/débito, Nequi y Bancolombia. Tu reserva solo se
                confirma como <strong>Pagada</strong> cuando nuestro servidor verifica la respuesta
                auténtica de Wompi.
              </p>

              {paymentError && (
                <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {paymentError}
                </div>
              )}

              {unconfiguredPaymentInfo ? (
                <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                    <div className="space-y-2">
                      <p className="font-bold">
                        MODO DE PRUEBAS CLARAMENTE IDENTIFICADO (SIN CREDENCIALES WOMPI)
                      </p>
                      <p className="leading-relaxed">{unconfiguredPaymentInfo.notice}</p>
                      <div className="rounded-lg bg-white/80 p-3 text-slate-800">
                        <p>
                          <strong>Referencia generada:</strong> {unconfiguredPaymentInfo.reference}
                        </p>
                        <p>
                          <strong>Monto:</strong> {formatCOP(unconfiguredPaymentInfo.amount_cop)} COP
                        </p>
                        <p className="mt-1 flex items-center gap-2">
                          <strong>Estado actual:</strong>
                          <PaymentStatusBadge status={unconfiguredPaymentInfo.status} />
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePayWithWompi}
                  disabled={initiatingPayment}
                  className="btn-accent mt-4 w-full py-3.5 text-sm"
                >
                  <CreditCard className="h-4 w-4" />
                  {initiatingPayment
                    ? 'Preparando checkout seguro...'
                    : `Pagar ${formatCOP(createdBooking.total_amount_cop)} con Wompi`}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={`/consultar-reserva?code=${encodeURIComponent(createdBooking.booking_code)}&email=${encodeURIComponent(createdBooking.customer_email)}`}
                className="btn-outline flex-1 text-xs"
              >
                <Search className="h-4 w-4" />
                Consultar estado de reserva
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Confirmar por WhatsApp
              </a>
            </div>

            <button
              type="button"
              onClick={resetForNewBooking}
              className="w-full text-center text-xs font-semibold text-slate-500 underline hover:text-slate-800"
            >
              Crear otra reserva
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <CalendarCheck className="h-4 w-4" />
          Sistema de reservas en línea
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Reserva tu viaje por Colombia
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Selecciona el destino, la fecha, el número de pasajeros y tu vehículo. Obtendrás un código
          de reserva inmediato y podrás pagar de forma segura con Wompi.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card-surface space-y-6 p-6 sm:p-8 lg:col-span-2">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Destino turístico *
              </label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                disabled={loadingCatalog}
                required
                className="input-field"
              >
                <option value="">Selecciona un destino...</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.duration}) — {formatCOP(d.price_cop)} / persona
                  </option>
                ))}
              </select>
              {fieldErrors.destination_id && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.destination_id}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Fecha del viaje *
              </label>
              <input
                type="date"
                min={getTodayISO()}
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                required
                className="input-field"
              />
              {fieldErrors.travel_date && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.travel_date}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Cantidad de pasajeros *
              </label>
              <input
                type="number"
                min={1}
                max={80}
                value={passengers}
                onChange={(e) => setPassengers(Math.max(1, Number(e.target.value) || 1))}
                required
                className="input-field"
              />
              {fieldErrors.passengers && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.passengers}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                Tipo de vehículo *
              </label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                disabled={loadingCatalog}
                required
                className="input-field"
              >
                <option value="">Selecciona un vehículo...</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} (Máx. {v.capacity} pax) — {formatCOP(v.rate_cop)}
                  </option>
                ))}
              </select>
              {capacityExceeded && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                  Este vehículo admite hasta {selectedVehicle?.capacity} pasajeros. Selecciona uno
                  más grande para {passengers} personas.
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-selva-800">
              Datos del cliente
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. María Fernanda Gómez"
                  required
                  minLength={3}
                  className="input-field"
                />
                {fieldErrors.customer_name && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.customer_name}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Ej. +57 310 555 1234"
                  required
                  className="input-field"
                />
                {fieldErrors.customer_phone && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.customer_phone}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                  className="input-field"
                />
                {fieldErrors.customer_email && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.customer_email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Observaciones adicionales (punto de recogida, equipaje, niños, etc.)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Indícanos hotel o dirección de recogida, horario preferido o requerimientos especiales..."
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || capacityExceeded}
            className="btn-primary w-full py-3.5 text-sm"
          >
            <CalendarCheck className="h-4 w-4" />
            {submitting ? 'Registrando reserva...' : 'Confirmar solicitud de reserva'}
          </button>
        </form>

        {/* RESUMEN DE COSTOS */}
        <aside className="space-y-4">
          <div className="card-surface sticky top-24 p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">Resumen de tu viaje</h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-500">Destino</span>
                <span className="text-right font-bold text-slate-900">
                  {selectedDestination?.name || 'Por seleccionar'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-500">Vehículo</span>
                <span className="text-right font-bold text-slate-900">
                  {selectedVehicle?.name || 'Por seleccionar'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Pasajeros</span>
                <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                  <Users className="h-3.5 w-3.5 text-selva-700" />
                  {passengers}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Fecha</span>
                <span className="font-semibold text-slate-900">
                  {travelDate ? formatDateCO(travelDate) : 'Sin definir'}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  Recorrido ({formatCOP(pricing.destPrice)} × {passengers})
                </span>
                <span>{formatCOP(pricing.destSub)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Transporte turístico</span>
                <span>{formatCOP(pricing.vehRate)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-selva-800">
                <span>Total estimado</span>
                <span>{formatCOP(pricing.total)}</span>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-selva-50 p-4 text-xs leading-relaxed text-selva-900">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="h-4 w-4 text-selva-700" />
                Reserva segura y sin sorpresas
              </p>
              <p className="mt-1 text-selva-800/90">
                Al registrar tu solicitud podrás pagar por PSE, tarjetas o Nequi a través de Wompi
                Colombia. Nunca almacenamos datos de tarjetas bancarias.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
