import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCompany } from '../context/CompanyContext';

export const AdminLoginPage: React.FC = () => {
  const { user, login, loading } = useAuth();
  const { company, databaseMode } = useCompany();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="card-surface w-full p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-selva-800 text-sol-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Panel Administrativo
          </h1>
          <p className="mt-1 text-xs text-slate-500">{company.trade_name}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Correo de administrador
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="input-field"
              placeholder="admin@tudominio.com.co"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="input-field"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <Lock className="h-4 w-4" />
            {submitting ? 'Verificando acceso...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-500">
          Modo de autenticación activo:{' '}
          <strong className="text-slate-700">
            {databaseMode === 'supabase' ? 'Supabase Auth' : 'Modo Local (.env)'}
          </strong>
          . Las credenciales nunca se almacenan en el código fuente.
        </div>
      </div>
    </div>
  );
};
