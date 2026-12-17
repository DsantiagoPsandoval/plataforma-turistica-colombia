import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { env } from '../config/env.js';
import { dataStore } from '../services/dataStore.js';
import {
  buildWompiCheckoutUrl,
  fetchWompiTransactionFromServer,
  getWompiPublicStatus,
  mapWompiStatus,
} from '../services/wompiService.js';
import { sanitizeEmail, sanitizeText } from '../utils/sanitize.js';

const router = Router();

const initiatePaymentSchema = z.object({
  booking_code: z.string().trim().min(4).max(40),
  customer_email: z.string().trim().email(),
});

const verifyReturnSchema = z.object({
  transaction_id: z.string().trim().min(4).max(120),
  reference: z.string().trim().max(120).optional(),
});

/**
 * Inicia el proceso de pago en línea con Wompi.
 * - Verifica que la reserva exista, pertenezca al correo y no esté pagada/cancelada.
 * - Previene pagos duplicados.
 * - Si Wompi está configurado, genera la firma de integridad en el servidor y retorna
 *   la URL oficial de Wompi Web Checkout.
 * - Si Wompi NO está configurado, registra el intento en estado 'pendiente' bajo modo
 *   'unconfigured' y NO simula pagos aprobados.
 */
router.post('/initiate', async (req, res, next) => {
  try {
    const parsed = initiatePaymentSchema.parse(req.body);
    const booking = await dataStore.getBookingByCodeAndEmail(
      sanitizeText(parsed.booking_code, 40),
      sanitizeEmail(parsed.customer_email)
    );

    if (!booking) {
      return res.status(404).json({
        error: 'Reserva no encontrada. Verifica el código y correo electrónico.',
      });
    }

    if (booking.status === 'cancelada') {
      return res.status(400).json({
        error: 'Esta reserva está cancelada y no puede ser pagada.',
      });
    }

    if (booking.status === 'pagada') {
      return res.status(409).json({
        error: 'Esta reserva ya cuenta con un pago aprobado y verificado.',
      });
    }

    const totalCop = Number(booking.total_amount_cop || 0);
    if (totalCop <= 0) {
      return res.status(400).json({
        error:
          'Esta reserva requiere cotización personalizada antes de pagar en línea. Contáctanos por WhatsApp.',
      });
    }

    // Verificar si ya existe un pago aprobado o pendiente reciente para prevenir duplicados
    const existingPayments = await dataStore.getPaymentsByBookingId(booking.id);
    const alreadyApproved = existingPayments.find((p) => p.status === 'aprobado');
    if (alreadyApproved) {
      return res.status(409).json({
        error: 'Ya existe un pago aprobado para esta reserva.',
        reference: alreadyApproved.reference,
      });
    }

    const amountInCents = Math.round(totalCop * 100);
    const reference = `PAY-${booking.booking_code}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const redirectUrl = `${env.frontendUrl.replace(/\/$/, '')}/pago/resultado?ref=${encodeURIComponent(reference)}&code=${encodeURIComponent(booking.booking_code)}`;

    if (!env.isWompiCheckoutConfigured) {
      // MODO DE PRUEBAS CLARAMENTE IDENTIFICADO: nunca simula pagos reales ni aprueba transacciones ficticias
      const pendingPayment = await dataStore.createPayment({
        booking_id: booking.id,
        reference,
        provider: 'wompi',
        provider_environment: 'unconfigured',
        provider_transaction_id: null,
        payment_method: 'Pendiente de credenciales Wompi',
        amount_cop: totalCop,
        amount_in_cents: amountInCents,
        currency: 'COP',
        status: 'pendiente',
        verified_by_server: false,
        verified_at: null,
        provider_payload: {
          mode: 'unconfigured_sandbox_notice',
          note: 'Credenciales WOMPI_PUBLIC_KEY y WOMPI_INTEGRITY_SECRET no configuradas en .env.',
        },
      });

      return res.status(200).json({
        mode: 'unconfigured',
        checkout_ready: false,
        payment: {
          id: pendingPayment.id,
          reference: pendingPayment.reference,
          amount_cop: pendingPayment.amount_cop,
          amount_in_cents: pendingPayment.amount_in_cents,
          currency: pendingPayment.currency,
          status: pendingPayment.status,
        },
        gateway: getWompiPublicStatus(),
        notice:
          'MODO DE PRUEBAS SIN CREDENCIALES WOMPI: Para redirigir al checkout real de Wompi (PSE, Tarjetas, Nequi), configura WOMPI_PUBLIC_KEY, WOMPI_INTEGRITY_SECRET y WOMPI_EVENTS_SECRET en backend/.env. Esta transacción permanece en estado PENDIENTE y no se aprueba automáticamente.',
      });
    }

    const checkoutUrl = buildWompiCheckoutUrl({
      reference,
      amountInCents,
      currency: 'COP',
      customerEmail: booking.customer_email,
      customerFullName: booking.customer_name,
      redirectUrl,
    });

    const payment = await dataStore.createPayment({
      booking_id: booking.id,
      reference,
      provider: 'wompi',
      provider_environment: env.wompiEnv,
      provider_transaction_id: null,
      payment_method: '',
      amount_cop: totalCop,
      amount_in_cents: amountInCents,
      currency: 'COP',
      status: 'pendiente',
      verified_by_server: false,
      verified_at: null,
      provider_payload: {
        initiated_at: new Date().toISOString(),
        wompi_env: env.wompiEnv,
      },
    });

    return res.status(200).json({
      mode: env.wompiEnv,
      checkout_ready: true,
      checkout_url: checkoutUrl,
      payment: {
        id: payment.id,
        reference: payment.reference,
        amount_cop: payment.amount_cop,
        amount_in_cents: payment.amount_in_cents,
        currency: payment.currency,
        status: payment.status,
      },
      gateway: getWompiPublicStatus(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Verificación servidor-a-servidor cuando el cliente regresa del Checkout de Wompi.
 * NUNCA confía en parámetros del navegador: consulta directamente la API oficial de Wompi.
 */
router.post('/verify-return', async (req, res, next) => {
  try {
    const parsed = verifyReturnSchema.parse(req.body);

    if (!env.isWompiCheckoutConfigured) {
      return res.status(503).json({
        error:
          'Wompi no está configurado en el servidor. No es posible verificar transacciones reales sin credenciales.',
      });
    }

    const tx = await fetchWompiTransactionFromServer(parsed.transaction_id);
    if (!tx || !tx.reference) {
      return res.status(404).json({
        error: 'Transacción no encontrada en Wompi.',
      });
    }

    const payment = await dataStore.getPaymentByReference(tx.reference);
    if (!payment) {
      return res.status(404).json({
        error: 'No encontramos un intento de pago local asociado a esa referencia.',
      });
    }

    // Verificar que el monto coincida exactamente
    if (Number(tx.amount_in_cents) !== Number(payment.amount_in_cents)) {
      return res.status(400).json({
        error: 'Discrepancia en el monto de la transacción verificada.',
      });
    }

    const mappedStatus = mapWompiStatus(tx.status);

    // No degradar un pago ya aprobado
    const finalStatus = payment.status === 'aprobado' ? 'aprobado' : mappedStatus;

    const updatedPayment = await dataStore.updatePayment(payment.id, {
      provider_transaction_id: tx.id,
      payment_method: tx.payment_method_type || tx.payment_method?.type || '',
      status: finalStatus,
      verified_by_server: true,
      verified_at: new Date().toISOString(),
      provider_payload: {
        id: tx.id,
        status: tx.status,
        reference: tx.reference,
        amount_in_cents: tx.amount_in_cents,
        currency: tx.currency,
        payment_method_type: tx.payment_method_type,
        finalized_at: tx.finalized_at,
        source: 'server_api_verification',
      },
    });

    let updatedBooking = await dataStore.getBookingById(payment.booking_id);
    if (finalStatus === 'aprobado' && updatedBooking && updatedBooking.status !== 'pagada') {
      updatedBooking = await dataStore.updateBookingStatus(updatedBooking.id, 'pagada');
    }

    res.json({
      verified: true,
      payment: updatedPayment,
      booking: updatedBooking,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
