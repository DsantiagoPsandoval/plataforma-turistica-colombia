import { Router } from 'express';
import { dataStore } from '../services/dataStore.js';
import {
  mapWompiStatus,
  verifyWompiWebhookSignature,
} from '../services/wompiService.js';

const router = Router();

/**
 * Webhook oficial de Wompi Colombia.
 * URL para configurar en el panel de Wompi:
 *   https://tu-backend.com/api/webhooks/wompi
 *
 * Seguridad:
 * 1. Verifica obligatoriamente la firma criptográfica SHA-256 con WOMPI_EVENTS_SECRET.
 * 2. Verifica coincidencia de referencia y monto en centavos.
 * 3. Es idempotente: no duplica confirmaciones ni degrada pagos ya aprobados.
 * 4. Confirma la reserva como 'pagada' ÚNICAMENTE cuando Wompi confirma estado APPROVED.
 */
router.post('/wompi', async (req, res, next) => {
  try {
    const event = req.body;
    const headerChecksum = req.headers['x-event-checksum'];

    const verification = verifyWompiWebhookSignature(event, headerChecksum);
    if (!verification.valid) {
      return res.status(401).json({
        error: 'Firma de webhook Wompi inválida.',
        reason: verification.reason,
      });
    }

    if (event.event !== 'transaction.updated') {
      return res.status(200).json({ received: true, ignored_event: event.event });
    }

    const tx = event?.data?.transaction;
    if (!tx || !tx.reference) {
      return res.status(400).json({ error: 'Payload de transacción incompleto.' });
    }

    const payment = await dataStore.getPaymentByReference(tx.reference);
    if (!payment) {
      return res.status(404).json({
        error: `Referencia de pago no encontrada: ${tx.reference}`,
      });
    }

    // Validar integridad de monto y moneda
    if (
      Number(tx.amount_in_cents) !== Number(payment.amount_in_cents) ||
      String(tx.currency || '').toUpperCase() !== String(payment.currency || 'COP').toUpperCase()
    ) {
      return res.status(400).json({
        error: 'El monto o moneda del webhook no coincide con la orden registrada.',
      });
    }

    const mappedStatus = mapWompiStatus(tx.status);

    // Idempotencia: si ya estaba aprobado con la misma transacción, responder 200 sin duplicar
    if (payment.status === 'aprobado') {
      return res.status(200).json({
        received: true,
        idempotent: true,
        status: payment.status,
      });
    }

    const updatedPayment = await dataStore.updatePayment(payment.id, {
      provider_transaction_id: tx.id || payment.provider_transaction_id,
      payment_method: tx.payment_method_type || payment.payment_method || '',
      status: mappedStatus,
      verified_by_server: true,
      verified_at: new Date().toISOString(),
      provider_payload: {
        event: event.event,
        environment: event.environment,
        sent_at: event.sent_at,
        transaction_id: tx.id,
        wompi_status: tx.status,
        payment_method_type: tx.payment_method_type,
        amount_in_cents: tx.amount_in_cents,
        currency: tx.currency,
        source: 'wompi_webhook_verified',
      },
    });

    // Confirmar la reserva ÚNICAMENTE después de verificar el pago aprobado
    if (mappedStatus === 'aprobado') {
      const booking = await dataStore.getBookingById(payment.booking_id);
      if (booking && booking.status !== 'cancelada') {
        await dataStore.updateBookingStatus(booking.id, 'pagada');
      }
    }

    return res.status(200).json({
      received: true,
      verified: true,
      reference: updatedPayment.reference,
      payment_status: updatedPayment.status,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
