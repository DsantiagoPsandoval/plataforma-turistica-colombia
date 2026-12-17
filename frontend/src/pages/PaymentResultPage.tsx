import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Clock, XCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import type { Booking, Payment } from '../types';
import { formatCOP } from '../lib/formatters';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';

export const PaymentResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const txId = searchParams.get('id') || '';
  const ref = searchParams.get('ref') || '';
  const code = searchParams.get('code') || '';

  const [loading, setLoading] = useState(Boolean(txId));
  const [error, setError] = useState('');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!txId) return;
    let active = true;
    api
      .verifyPaymentReturn(txId, ref || undefined)
      .then((res) => {
        if (!active) return;
        setPayment(res.payment);
        setBooking(res.booking);
      })
      .catch((err) => {
        if (active) setError(err.message || 'No fue posible verificar la transacción en el servidor.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [txId, ref]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="card-surface p-8 text-center">
        {loading ? (
          <div className="space-y-3 py-6">
            <Clock className="mx-auto h-10 w-10 animate-spin text-selva-700" />
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Verificando transacción con Wompi...
            </h1>
            <p className="text-sm text-slate-600">
              Nuestro servidor está validando la respuesta auténtica de la pasarela.
            </p>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <XCircle className="mx-auto h-12 w-12 text-rose-600" />
            <h1 className="font-display text-2xl font-bold text-slate-900">
              No se pudo confirmar el pago automáticamente
            </h1>
            <p className="text-sm text-slate-600">{error}</p>
            <p className="text-xs text-slate-500">
              Si ya realizaste el débito, el webhook de Wompi actualizará tu reserva en unos
              instantes. Puedes verificarlo con tu código de reserva.
            </p>
            <Link
              to={code ? `/consultar-reserva?code=${encodeURIComponent(code)}` : '/consultar-reserva'}
              className="btn-primary mt-4"
            >
              Consultar estado de reserva
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : payment ? (
          <div className="space-y-5">
            {payment.status === 'aprobado' ? (
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            ) : payment.status === 'pendiente' ? (
              <Clock className="mx-auto h-14 w-14 text-amber-500" />
            ) : (
              <XCircle className="mx-auto h-14 w-14 text-rose-600" />
            )}

            <h1 className="font-display text-3xl font-bold text-slate-900">
              {payment.status === 'aprobado'
                ? '¡Pago verificado y aprobado!'
                : payment.status === 'pendiente'
                  ? 'Pago en proceso de verificación'
                  : 'Transacción no aprobada'}
            </h1>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-selva-50 px-3 py-1 text-xs font-bold text-selva-800">
              <ShieldCheck className="h-4 w-4" />
              Estado verificado servidor-a-servidor
            </div>

            <div className="rounded-2xl bg-slate-50 p-5 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Referencia</span>
                <strong className="text-slate-900">{payment.reference}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Monto</span>
                <strong className="text-slate-900">{formatCOP(payment.amount_cop)}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Estado del pago</span>
                <PaymentStatusBadge status={payment.status} />
              </div>
              {booking && (
                <div className="flex justify-between items-center border-t border-slate-200 pt-2">
                  <span className="text-slate-500">Reserva {booking.booking_code}</span>
                  <BookingStatusBadge status={booking.status} />
                </div>
              )}
            </div>

            <Link to="/consultar-reserva" className="btn-primary">
              Ver detalle completo de mi reserva
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Consulta el resultado de tu pago
            </h1>
            <p className="text-sm text-slate-600">
              No recibimos un identificador de transacción de Wompi en la URL. Verifica el estado de
              tu reserva usando tu código y correo electrónico.
            </p>
            <Link to="/consultar-reserva" className="btn-primary">
              Ir a Consultar Reserva
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
