import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Music, Landmark, Award, ArrowRight } from 'lucide-react';
import { COLOMBIA_CULTURE_HIGHLIGHTS } from '../data/colombiaCatalog';

const musicalRhythms = [
  { name: 'Cumbia y Vallenato', region: 'Caribe', desc: 'Acordeón, caja, guacharaca y tambores que narran la vida costera.' },
  { name: 'Bambuco y Pasillo', region: 'Andina', desc: 'Tiple, bandola y guitarra en las montañas de Antioquia, Boyacá y Tolima.' },
  { name: 'Currulao y Marimba', region: 'Pacífica', desc: 'Patrimonio UNESCO del litoral Pacífico afrocolombiano.' },
  { name: 'Joropo Llanero', region: 'Orinoquía', desc: 'Arpa, cuatro, maracas y zapateo recio en los Llanos Orientales.' },
];

export const CulturePage: React.FC = () => {
  useEffect(() => {
    document.title = 'Cultura y Tradiciones de Colombia | Patrimonio, Música y Festivales';
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-selva-700">
          <Landmark className="h-4 w-4" />
          Identidad y patrimonio
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-azul-800 sm:text-4xl">
          Cultura y tradiciones de Colombia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Colombia es un país pluriétnico y multicultural donde conviven más de 65 lenguas indígenas,
          expresiones afrocolombianas, raizales y campesinas reconocidas por la UNESCO.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {COLOMBIA_CULTURE_HIGHLIGHTS.map((item) => (
          <article key={item.title} className="card-surface overflow-hidden sm:flex">
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              className="h-52 w-full object-cover sm:h-auto sm:w-52 shrink-0"
            />
            <div className="p-6">
              <span className="inline-flex items-center gap-1 rounded-full bg-sol-50 px-3 py-1 text-xs font-bold text-azul-800">
                <Award className="h-3.5 w-3.5 text-sol-600" />
                {item.badge} · {item.region}
              </span>
              <h2 className="mt-3 font-display text-xl font-bold text-azul-800">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-14 rounded-3xl bg-azul-800 p-8 text-white sm:p-10">
        <div className="flex items-center gap-2 text-sol-500">
          <Music className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-widest">Ritmos de Colombia</span>
        </div>
        <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          Un país que suena distinto en cada región
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {musicalRhythms.map((r) => (
            <div key={r.name} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-bold text-sol-500">Región {r.region}</p>
              <h3 className="mt-1 font-display text-lg font-bold">{r.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">{r.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <Link to="/destinos" className="btn-accent bg-sol-500 text-azul-900">
            Descubrir destinos culturales
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
