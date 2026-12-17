import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const clean = (val) => (typeof val === 'string' ? val.trim() : '');

const supabaseUrl = clean(process.env.SUPABASE_URL);
const supabaseAnonKey = clean(process.env.SUPABASE_ANON_KEY);
const supabaseServiceRoleKey = clean(process.env.SUPABASE_SERVICE_ROLE_KEY);

const isPlaceholder = (val) =>
  !val || val.includes('tu-proyecto.supabase.co') || val.startsWith('tu_supabase_');

const isSupabaseConfigured =
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabaseServiceRoleKey) &&
  supabaseUrl.startsWith('https://');

const wompiPublicKey = clean(process.env.WOMPI_PUBLIC_KEY);
const wompiPrivateKey = clean(process.env.WOMPI_PRIVATE_KEY);
const wompiIntegritySecret = clean(process.env.WOMPI_INTEGRITY_SECRET);
const wompiEventsSecret = clean(process.env.WOMPI_EVENTS_SECRET);
const wompiEnv = clean(process.env.WOMPI_ENV).toLowerCase() === 'production' ? 'production' : 'sandbox';

const isWompiCheckoutConfigured = Boolean(wompiPublicKey && wompiIntegritySecret);
const isWompiWebhookConfigured = Boolean(wompiEventsSecret);

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: clean(process.env.NODE_ENV) || 'development',
  frontendUrl: clean(process.env.FRONTEND_URL) || 'http://localhost:5173',
  backendPublicUrl: clean(process.env.BACKEND_PUBLIC_URL) || 'http://localhost:4000',
  corsOrigin: clean(process.env.CORS_ORIGIN) || 'http://localhost:5173',

  supabaseUrl,
  supabaseAnonKey,
  supabaseServiceRoleKey,
  supabaseStorageBucket: clean(process.env.SUPABASE_STORAGE_BUCKET) || 'turismo-media',
  isSupabaseConfigured,

  wompiEnv,
  wompiPublicKey,
  wompiPrivateKey,
  wompiIntegritySecret,
  wompiEventsSecret,
  wompiCheckoutUrl: 'https://checkout.wompi.co/p/',
  wompiApiBase:
    wompiEnv === 'production'
      ? 'https://production.wompi.co/v1'
      : 'https://sandbox.wompi.co/v1',
  isWompiCheckoutConfigured,
  isWompiWebhookConfigured,

  allowLocalDemo: clean(process.env.ALLOW_LOCAL_DEMO).toLowerCase() !== 'false',
  localJwtSecret: clean(process.env.LOCAL_JWT_SECRET) || '',
  localAdminEmail: clean(process.env.LOCAL_ADMIN_EMAIL) || '',
  localAdminPassword: clean(process.env.LOCAL_ADMIN_PASSWORD) || '',
};
