import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CreditCard, ShieldCheck, AlertTriangle, MessageCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { Booking, Payment } from '../types';
import { formatCOP, formatDateCO } from '../lib/formatters';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const BookingStatusPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { company } = useCompany();

  const [code, setCode] = useState(searchParams.get('code') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ booking: Booking; payments: Payment[] } | null>(null);
  const [payNotice, setPayNotice] = useState('');
  const [paying, setPaying] = useState(false);

  const runLookup = async (bookingCode: string, customerEmail: string) => {
    setError('');
    setPayNotice('');
    setLoading(true);
    try {
      const res = await api.lookupBooking(bookingCode, customerEmail);
      setResult(res);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'No encontramos esa reserva.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qCode = searchParams.get('code');
    const qEmail = searchParams.get('email');
    if (qCode && qEmail) {
      runLookup(qCode, qEmail);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(code.trim(), email.trim());
  };

  const handlePayNow = async () => {
    if (!result) return;
    setPaying(true);
    setPayNotice('');
    try {
      const res = await api.initiatePayment(
        result.booking.booking_code,
        result.booking.customer_email
      );
      if (res.checkout_ready && res.checkout_url) {
        window.location.href = res.checkout_url;
        return;
      }
      setPayNotice(
        res.notice ||
          'Modo de pruebas sin credenciales Wompi. La transacción queda en estado pendiente.'
      );
      await runLookup(result.booking.booking_code, result.booking.customer_email);
    } catch (err) {
      setPayNotice(err instanceof Error ? err.message : 'Error iniciando pago.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
          Seguimiento en línea
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Consulta el estado de tu reserva
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Ingresa tu código de reserva y el correo electrónico registrado para ver el estado actual y
          tus transacciones verificadas.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="card-surface mt-8 grid gap-4 p-6 sm:grid-cols-3 sm:items-end"
      >
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700">Código de reserva</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Ej. COL-2026-AB12CD"
            required
            className="input-field uppercase"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700">
            Correo electrónico
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            required
            className="input-field"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary py-2.5">
          <Search className="h-4 w-4" />
          {loading ? 'Buscando...' : 'Consultar'}
        </button>
      </form>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {result && (
        <div className="card-surface mt-8 space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Código de reserva</p>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {result.booking.booking_code}
              </h2>
            </div>
            <BookingStatusBadge status={result.booking.status} />
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Destino</dt>
              <dd className="font-bold text-slate-900">{result.booking.destination_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Vehículo</dt>
              <dd className="font-bold text-slate-900">{result.booking.vehicle_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Fecha del viaje</dt>
              <dd className="font-bold text-slate-900">
                {formatDateCO(result.booking.travel_date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Pasajeros</dt>
              <dd className="font-semibold text-slate-800">{result.booking.passengers}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Titular</dt>
              <dd className="font-semibold text-slate-800">{result.booking.customer_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total</dt>
              <dd className="font-extrabold text-selva-800">
                {formatCOP(result.booking.total_amount_cop)}
              </dd>
            </div>
          </dl>

          {result.booking.status !== 'pagada' && result.booking.status !== 'cancelada' && (
            <div className="rounded-2xl border border-selva-200 bg-selva-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold text-selva-900">
                  Tu reserva aún está pendiente de pago en línea.
                </p>
                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={paying}
                  className="btn-accent py-2 text-xs"
                >
                  <CreditCard className="h-4 w-4" />
                  {paying ? 'Iniciando...' : 'Pagar con Wompi'}
                </button>
              </div>
              {payNotice && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  {payNotice}
                </p>
              )}
            </div>
          )}

          {/* Historial de pagos */}
          <div>
            <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-slate-700">
              Historial de transacciones
            </h3>
            {result.payments.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Aún no se han iniciado transacciones de pago en línea para esta reserva.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {result.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{p.reference}</p>
                      <p className="text-slate-500">
                        {formatDateCO(p.created_at)} · {p.payment_method || 'Wompi'} ·{' '}
                        {p.provider_environment}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-900">{formatCOP(p.amount_cop)}</span>
                      <PaymentStatusBadge status={p.status} />
                      {p.verified_by_server && (
                        <span
                          title="Verificado por servidor"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verificado
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2">
            <a
              href={buildWhatsAppUrl(
                company.whatsapp,
                `Hola ${company.trade_name}, consulto por mi reserva ${result.booking.booking_code}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              Escribir por WhatsApp sobre esta reserva
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
