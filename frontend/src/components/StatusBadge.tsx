import React from 'react';
import type { BookingStatus, PaymentStatus } from '../types';

const bookingStyles: Record<BookingStatus, string> = {
  pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
  confirmada: 'bg-sky-100 text-sky-800 border-sky-200',
  pagada: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelada: 'bg-rose-100 text-rose-800 border-rose-200',
};

const bookingLabels: Record<BookingStatus, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  pagada: 'Pagada',
  cancelada: 'Cancelada',
};

const paymentStyles: Record<PaymentStatus, string> = {
  pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
  aprobado: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rechazado: 'bg-rose-100 text-rose-800 border-rose-200',
  expirado: 'bg-slate-200 text-slate-700 border-slate-300',
};

const paymentLabels: Record<PaymentStatus, string> = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
  expirado: 'Expirado',
};

export const BookingStatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
      bookingStyles[status] || 'bg-slate-100 text-slate-700'
    }`}
  >
    {bookingLabels[status] || status}
  </span>
);

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
      paymentStyles[status] || 'bg-slate-100 text-slate-700'
    }`}
  >
    {paymentLabels[status] || status}
  </span>
);
