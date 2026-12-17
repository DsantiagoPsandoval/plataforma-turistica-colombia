import crypto from 'crypto';
import { env } from '../config/env.js';

/**
 * Mapeo oficial de estados de Wompi -> estados internos de pago en español.
 */
export function mapWompiStatus(wompiStatus) {
  const normalized = String(wompiStatus || '').toUpperCase();
  switch (normalized) {
    case 'APPROVED':
      return 'aprobado';
    case 'PENDING':
      return 'pendiente';
    case 'DECLINED':
    case 'ERROR':
      return 'rechazado';
    case 'VOIDED':
    case 'EXPIRED':
      return 'expirado';
    default:
      return 'pendiente';
  }
}

/**
 * Firma de integridad oficial de Wompi Web Checkout:
 * SHA256(reference + amountInCents + currency + integritySecret)
 */
export function generateIntegritySignature({ reference, amountInCents, currency = 'COP' }) {
  if (!env.wompiIntegritySecret) {
    throw new Error('WOMPI_INTEGRITY_SECRET no está configurado en el servidor.');
  }
  const chain = `${reference}${amountInCents}${currency}${env.wompiIntegritySecret}`;
  return crypto.createHash('sha256').update(chain, 'utf8').digest('hex');
}

/**
 * Construye la URL segura de redirección a Wompi Web Checkout.
 */
export function buildWompiCheckoutUrl({
  reference,
  amountInCents,
  currency = 'COP',
  customerEmail,
  customerFullName,
  redirectUrl,
}) {
  const integritySignature = generateIntegritySignature({
    reference,
    amountInCents,
    currency,
  });

  const params = new URLSearchParams({
    'public-key': env.wompiPublicKey,
    currency,
    'amount-in-cents': String(amountInCents),
    reference,
    'signature:integrity': integritySignature,
    'redirect-url': redirectUrl,
  });

  if (customerEmail) params.set('customer-data:email', customerEmail);
  if (customerFullName) params.set('customer-data:full-name', customerFullName);

  return `${env.wompiCheckoutUrl}?${params.toString()}`;
}

/**
 * Resuelve rutas con puntos dentro de un objeto (ej. "transaction.id").
 */
function getNestedValue(obj, pathStr) {
  return pathStr.split('.').reduce((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    return acc[key];
  }, obj);
}

/**
 * Verifica la autenticidad criptográfica de un webhook de Wompi
 * siguiendo la especificación oficial:
 * SHA256(concat(properties values) + timestamp + WOMPI_EVENTS_SECRET)
 */
export function verifyWompiWebhookSignature(eventBody, headerChecksum) {
  if (!env.wompiEventsSecret) {
    return {
      valid: false,
      reason: 'WOMPI_EVENTS_SECRET no está configurado en el servidor.',
    };
  }

  const signature = eventBody?.signature;
  const timestamp = eventBody?.timestamp;
  const data = eventBody?.data;

  if (!signature || !Array.isArray(signature.properties) || !signature.checksum || !timestamp || !data) {
    return {
      valid: false,
      reason: 'Estructura de firma de webhook Wompi incompleta.',
    };
  }

  const concatenatedValues = signature.properties
    .map((prop) => {
      const value = getNestedValue(data, prop);
      return value === undefined || value === null ? '' : String(value);
    })
    .join('');

  const rawString = `${concatenatedValues}${timestamp}${env.wompiEventsSecret}`;
  const expectedChecksum = crypto.createHash('sha256').update(rawString, 'utf8').digest('hex');

  const providedChecksum = String(headerChecksum || signature.checksum).toLowerCase();

  try {
    const expectedBuf = Buffer.from(expectedChecksum, 'hex');
    const providedBuf = Buffer.from(providedChecksum, 'hex');
    if (expectedBuf.length !== providedBuf.length) {
      return { valid: false, reason: 'Longitud de checksum inválida.' };
    }
    const isMatch = crypto.timingSafeEqual(expectedBuf, providedBuf);
    return {
      valid: isMatch,
      reason: isMatch ? 'OK' : 'La firma criptográfica del webhook no coincide.',
    };
  } catch {
    return { valid: false, reason: 'Formato de checksum inválido.' };
  }
}

/**
 * Consulta servidor-a-servidor el estado real de una transacción en Wompi.
 * Nunca se confía en parámetros del navegador del cliente.
 */
export async function fetchWompiTransactionFromServer(transactionId) {
  if (!transactionId) {
    throw new Error('ID de transacción requerido.');
  }
  const url = `${env.wompiApiBase}/transactions/${encodeURIComponent(transactionId)}`;
  const headers = { Accept: 'application/json' };
  if (env.wompiPrivateKey) {
    headers.Authorization = `Bearer ${env.wompiPrivateKey}`;
  }

  const response = await fetch(url, { method: 'GET', headers });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error consultando transacción en Wompi (${response.status}): ${text}`);
  }
  const json = await response.json();
  return json?.data || null;
}

export function getWompiPublicStatus() {
  return {
    provider: 'wompi',
    environment: env.isWompiCheckoutConfigured ? env.wompiEnv : 'unconfigured',
    checkout_configured: env.isWompiCheckoutConfigured,
    webhook_configured: env.isWompiWebhookConfigured,
    supported_methods: ['PSE', 'Tarjetas de crédito y débito', 'Nequi', 'Botón Bancolombia'],
  };
}
