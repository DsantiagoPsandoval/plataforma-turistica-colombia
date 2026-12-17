import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { dataStore } from './services/dataStore.js';
import { getWompiPublicStatus } from './services/wompiService.js';
import { publicApiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import publicRoutes from './routes/public.js';
import bookingsRoutes from './routes/bookings.js';
import paymentsRoutes from './routes/payments.js';
import webhooksRoutes from './routes/webhooks.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error('Origen no permitido por política CORS.'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Servir imágenes subidas localmente en modo desarrollo
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Webhooks de Wompi (sin rate-limit estricto de navegador)
app.use('/api/webhooks', webhooksRoutes);

// Rutas públicas y de reservas
app.use('/api', publicApiLimiter, publicRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  const wompi = getWompiPublicStatus();
  console.log(`\n=============================================================`);
  console.log(`  Rutas de Colombia API escuchando en http://localhost:${env.port}`);
  console.log(`  Base de datos: ${dataStore.getMode().toUpperCase()}`);
  console.log(
    `  Wompi Pagos:   ${wompi.checkout_configured ? wompi.environment.toUpperCase() : 'MODO PRUEBAS SIN CREDENCIALES'}`
  );
  console.log(`=============================================================\n`);
});
