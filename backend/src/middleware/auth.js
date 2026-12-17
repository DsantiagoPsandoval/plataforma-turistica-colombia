import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';

export function signLocalAdminToken(email) {
  if (!env.localJwtSecret || env.localJwtSecret.length < 16) {
    throw new Error('LOCAL_JWT_SECRET debe configurarse en .env (mínimo 16 caracteres).');
  }
  return jwt.sign({ email, role: 'admin', mode: 'local_demo' }, env.localJwtSecret, {
    expiresIn: '8h',
  });
}

export async function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'No autorizado. Se requiere token de autenticación de administrador.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: 'Token vacío o inválido.' });
    }

    if (env.isSupabaseConfigured && supabaseAdmin) {
      const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
      if (authError || !userData?.user) {
        return res.status(401).json({ error: 'Sesión inválida o expirada.' });
      }

      const { data: adminRecord, error: adminError } = await supabaseAdmin
        .from('admin_users')
        .select('user_id, email, full_name, role')
        .eq('user_id', userData.user.id)
        .maybeSingle();

      if (adminError || !adminRecord) {
        return res.status(403).json({
          error: 'Acceso denegado. Esta cuenta no tiene permisos de administrador.',
        });
      }

      req.adminUser = adminRecord;
      return next();
    }

    // Modo demo local (únicamente si Supabase no está configurado y ALLOW_LOCAL_DEMO=true)
    if (!env.allowLocalDemo || !env.localJwtSecret) {
      return res.status(503).json({
        error:
          'Autenticación administrativa no configurada. Configura Supabase Auth o variables locales en .env.',
      });
    }

    const decoded = jwt.verify(token, env.localJwtSecret);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Token sin privilegios de administrador.' });
    }

    req.adminUser = {
      email: decoded.email,
      full_name: 'Administrador (Modo Local)',
      role: 'admin',
      mode: 'local_demo',
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
}
