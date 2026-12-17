import { ZodError } from 'zod';

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Datos inválidos en la solicitud.',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'La imagen supera el tamaño máximo permitido (5 MB).',
    });
  }

  const statusCode = err?.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'Error interno del servidor. Intenta nuevamente.'
      : err.message || 'Solicitud rechazada.';

  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  return res.status(statusCode).json({ error: message });
}
