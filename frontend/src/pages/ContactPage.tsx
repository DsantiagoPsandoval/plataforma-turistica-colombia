import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { dataProvider } from '../lib/dataProvider';
import { useCompany } from '../context/CompanyContext';
import { buildWhatsAppUrl } from '../lib/whatsapp';

export const ContactPage: React.FC = () => {
  const { company } = useCompany();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await dataProvider.submitContactMessage({ name, email, phone, subject, message });
      setSuccess(res.message);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible enviar tu mensaje.');
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = buildWhatsAppUrl(
    company.whatsapp,
    `Hola ${company.trade_name}, tengo una consulta sobre sus servicios turísticos en Colombia.`
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-widest text-selva-700">
          Atención personalizada
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Contáctanos y planea tu viaje
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          ¿Necesitas un itinerario a la medida, transporte empresarial o cotización para grupos?
          Nuestro equipo te asesora sin compromiso.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <div className="card-surface space-y-5 p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">Canales directos</h2>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-selva-50 p-2.5 text-selva-800">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">Teléfono</p>
                <p className="text-sm font-bold text-slate-900">{company.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">WhatsApp</p>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-emerald-700 hover:underline"
                >
                  Iniciar conversación directa →
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-selva-50 p-2.5 text-selva-800">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">Correo electrónico</p>
                <p className="break-all text-sm font-bold text-slate-900">{company.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-selva-50 p-2.5 text-selva-800">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">Ubicación</p>
                <p className="text-sm font-semibold text-slate-800">{company.address}</p>
                <p className="text-xs text-slate-500">{company.city}</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Redes sociales
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {company.social_instagram && (
                  <a
                    href={company.social_instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-selva-100 hover:text-selva-900"
                  >
                    Instagram
                  </a>
                )}
                {company.social_facebook && (
                  <a
                    href={company.social_facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-selva-100 hover:text-selva-900"
                  >
                    Facebook
                  </a>
                )}
                {company.social_tiktok && (
                  <a
                    href={company.social_tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-selva-100 hover:text-selva-900"
                  >
                    TikTok
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6 sm:p-8 lg:col-span-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Envíanos un mensaje</h2>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Nombre *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="input-field"
                placeholder="Tu nombre"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Teléfono</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
                placeholder="+57 300 000 0000"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Correo electrónico *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
              placeholder="correo@ejemplo.com"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Asunto *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="input-field"
              placeholder="Ej. Cotización tour grupal a Cartagena"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Mensaje *</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              minLength={10}
              className="input-field"
              placeholder="Cuéntanos destino, fecha aproximada y cantidad de viajeros..."
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
            <Send className="h-4 w-4" />
            {submitting ? 'Enviando...' : 'Enviar mensaje'}
          </button>
        </form>
      </div>
    </div>
  );
};
