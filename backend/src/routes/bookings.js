import { Router } from 'express';
import { dataStore } from '../services/dataStore.js';
import { createBookingSchema, lookupBookingSchema } from '../utils/validators.js';
import {
  generateBookingCode,
  sanitizeEmail,
  sanitizePhone,
  sanitizeText,
} from '../utils/sanitize.js';
import { bookingLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', bookingLimiter, async (req, res, next) => {
  try {
    const parsed = createBookingSchema.parse(req.body);

    const customerEmail = sanitizeEmail(parsed.customer_email);
    const customerName = sanitizeText(parsed.customer_name, 120);
    const customerPhone = sanitizePhone(parsed.customer_phone);
    const notes = sanitizeText(parsed.notes || '', 1000);
    const idempotencyKey = parsed.idempotency_key
      ? sanitizeText(parsed.idempotency_key, 120)
      : undefined;

    // 1. Idempotencia para evitar envíos dobles accidentales
    if (idempotencyKey) {
      const existingByKey = await dataStore.findBookingByIdempotencyKey(idempotencyKey);
      if (existingByKey) {
        return res.status(200).json({
          booking: existingByKey,
          duplicate_prevented: true,
          message: 'Esta reserva ya fue registrada anteriormente.',
        });
      }
    }

    // 2. Validar existencia y estado del destino
    const destination = await dataStore.getDestinationByIdOrSlug(parsed.destination_id);
    if (!destination || !destination.active) {
      return res.status(404).json({ error: 'El destino seleccionado no está disponible.' });
    }

    // 3. Validar existencia, disponibilidad y capacidad del vehículo
    const vehicle = await dataStore.getVehicleById(parsed.vehicle_id);
    if (!vehicle || !vehicle.active) {
      return res.status(404).json({ error: 'El vehículo seleccionado no existe.' });
    }
    if (!vehicle.available) {
      return res.status(409).json({
        error: `El vehículo "${vehicle.name}" no está disponible en este momento. Selecciona otra opción.`,
      });
    }
    if (parsed.passengers > vehicle.capacity) {
      return res.status(400).json({
        error: `El vehículo "${vehicle.name}" tiene capacidad máxima para ${vehicle.capacity} pasajeros. Selecciona un vehículo de mayor capacidad.`,
      });
    }

    // 4. Evitar reserva duplicada activa (mismo correo + destino + fecha)
    const duplicate = await dataStore.findDuplicateActiveBooking({
      customer_email: customerEmail,
      destination_id: destination.id,
      travel_date: parsed.travel_date,
    });
    if (duplicate) {
      return res.status(409).json({
        error: `Ya existe una reserva activa (${duplicate.booking_code}) para ${destination.name} el ${parsed.travel_date} con este correo electrónico.`,
        existing_booking_code: duplicate.booking_code,
      });
    }

    // 5. Validar cupos diarios disponibles del destino
    const maxCapacity = Number(destination.max_daily_capacity || 30);
    const alreadyBooked = await dataStore.getBookedPassengersForDestinationDate(
      destination.id,
      parsed.travel_date
    );
    const remainingSlots = Math.max(0, maxCapacity - alreadyBooked);
    if (parsed.passengers > remainingSlots) {
      return res.status(409).json({
        error:
          remainingSlots === 0
            ? `No quedan cupos disponibles para ${destination.name} el ${parsed.travel_date}. Por favor elige otra fecha.`
            : `Solo quedan ${remainingSlots} cupos disponibles para ${destination.name} el ${parsed.travel_date}.`,
      });
    }

    // 6. Cálculo transparente del valor total en el servidor
    const destinationUnitPrice = Number(destination.price_cop || 0);
    const vehicleRate = Number(vehicle.rate_cop || 0);
    const destinationSubtotal = destinationUnitPrice * parsed.passengers;
    const vehicleSubtotal = vehicleRate;
    const totalAmount = destinationSubtotal + vehicleSubtotal;

    // 7. Generar código único de reserva
    let bookingCode = generateBookingCode();
    for (let i = 0; i < 5; i += 1) {
      const clash = await dataStore.getBookingByCode(bookingCode);
      if (!clash) break;
      bookingCode = generateBookingCode();
    }

    const booking = await dataStore.createBooking({
      booking_code: bookingCode,
      destination_id: destination.id,
      destination_name: destination.name,
      vehicle_id: vehicle.id,
      vehicle_name: vehicle.name,
      travel_date: parsed.travel_date,
      passengers: parsed.passengers,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      notes,
      destination_subtotal_cop: destinationSubtotal,
      vehicle_subtotal_cop: vehicleSubtotal,
      total_amount_cop: totalAmount,
      status: 'pendiente',
      idempotency_key: idempotencyKey || null,
    });

    res.status(201).json({
      booking,
      message: 'Reserva registrada con éxito. Puedes proceder al pago seguro en línea o consultar tu estado cuando lo necesites.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/lookup', async (req, res, next) => {
  try {
    const parsed = lookupBookingSchema.parse(req.body);
    const booking = await dataStore.getBookingByCodeAndEmail(
      sanitizeText(parsed.booking_code, 40),
      sanitizeEmail(parsed.customer_email)
    );

    if (!booking) {
      return res.status(404).json({
        error: 'No encontramos una reserva que coincida con ese código y correo electrónico.',
      });
    }

    const payments = await dataStore.getPaymentsByBookingId(booking.id);
    const sanitizedPayments = payments.map((p) => ({
      id: p.id,
      reference: p.reference,
      provider: p.provider,
      provider_environment: p.provider_environment,
      provider_transaction_id: p.provider_transaction_id,
      payment_method: p.payment_method,
      amount_cop: p.amount_cop,
      currency: p.currency,
      status: p.status,
      verified_by_server: p.verified_by_server,
      verified_at: p.verified_at,
      created_at: p.created_at,
    }));

    res.json({
      booking,
      payments: sanitizedPayments,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
