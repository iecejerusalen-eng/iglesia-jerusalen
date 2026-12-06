import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Compass, Cross, Globe2, HeartHandshake, Landmark,
  MessageCircle, Microscope, ShieldCheck, UsersRound,
} from 'lucide-react';
import { APOLOGETICS_REVIEW_DATE, apologeticsTopics } from '../../features/apologetics/content';

const topicIcons = [ShieldCheck, Globe2, BookOpen, HeartHandshake, Landmark, Microscope];

const conversationSteps = [
  { number: '01', title: 'Escucha', text: 'Pregunta qué cree la persona y qué fuentes le han ayudado a formar esa convicción.' },
  { number: '02', title: 'Aclara', text: 'Acuerden una pregunta concreta. Distingue la enseñanza institucional de la experiencia individual.' },
  { number: '03', title: 'Contrasta', text: 'Lean la fuente primaria y los pasajes bíblicos completos, en la traducción que ambos puedan revisar.' },
  { number: '04', title: 'Responde con esperanza', text: 'Explica la fe en Jesús con mansedumbre. Reconoce lo que no sabes y deja espacio para seguir conversando.' },
];

export default function ApologeticsHub() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-950 dark:bg-[#030817] dark:text-white">
      <Helmet>
        <title>Apologética y diálogo · Iglesia Jerusalén</title>
        <meta name="description" content="Guías bíblicas para explicar la esperanza cristiana, conocer otras tradiciones con respeto y consultar fuentes verificables." />
        <link rel="canonical" href="https://www.iecejerusalen.com/programas/apologetica" />
      </Helmet>

      <section id="apologetics_hero" className="relative isolate scroll-mt-28 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_12%,rgba(37,99,235,.18),transparent_30%),radial-gradient(circle_at_85%_5%,rgba(245,158,11,.15),transparent_25%)]" />
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-white/15 bg-gradient-to-br from-[#0b1f52] via-[#172f78] to-[#07122f] px-6 py-12 text-white shadow-[0_35px_100px_-35px_rgba(20,45,120,.65)] sm:px-10 sm:py-16 lg:px-14">
          <nav aria-label="Ruta de navegación" className="text-xs font-semibold text-blue-100/80">
            <Link to="/programas" className="rounded-sm underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200">Programas</Link>
            <span aria-hidden="true" className="mx-2 text-blue-200/60">/</span>
            <span aria-current="page">Apologética y diálogo</span>
          </nav>
          <div className="mt-8 grid items-end gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,.7fr)]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-amber-200"><MessageCircle size={15} aria-hidden="true" /> Formación bíblica</span>
              <h1 className="mt-5 max-w-4xl font-serif text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">Apologética y diálogo</h1>
              <p className="mt-6 max-w-3xl text-base leading-7 text-blue-100 sm:text-lg sm:leading-8"><span className="sm:hidden">Da razón de tu esperanza con fuentes verificables, Biblia en contexto y respeto.</span><span className="hidden sm:inline">Aprende a dar razón de la esperanza en Jesús. Estudia las creencias con fuentes de primera mano, abre la Biblia en contexto y conversa con convicción, mansedumbre y respeto.</span></p>
              <Link to="/programas/apologetica/fundamentos" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-amber-200 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-5 sm:text-sm">
                Ver los fundamentos <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="hidden rounded-3xl border border-white/15 bg-white/[.07] p-5 backdrop-blur-xl sm:p-6 lg:block">
              <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-200">Una guía para servir</p>
              <p className="mt-3 font-serif text-xl font-bold leading-snug">La persona es más importante que ganar una discusión.</p>
              <p className="mt-3 text-sm leading-6 text-blue-100/85">Estas páginas son recursos de formación. No definen lo que cree cada individuo ni reemplazan el acompañamiento pastoral.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="apologetics_method" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="method-title">
        <div className="grid gap-8 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-black uppercase tracking-[.2em] text-blue-800 dark:text-amber-300">Antes de abrir una guía</p>
            <h2 id="method-title" className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-4xl">Un camino de conversación, no de ataque.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">Primera de Pedro 3:15–16 une la razón de la esperanza con mansedumbre y respeto. Colosenses 4:5–6 nos recuerda responder con gracia.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/programas/apologetica/fundamentos" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 transition hover:border-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/15 dark:bg-white/5 dark:text-white">Leer el método <ArrowRight size={14} aria-hidden="true" /></Link>
              <Link to="/nosotros/doctrina" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-300 px-4 text-xs font-bold text-slate-700 transition hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/15 dark:text-slate-200">Nuestra doctrina <Cross size={14} aria-hidden="true" /></Link>
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {conversationSteps.map((step) => (
              <li key={step.number} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-42px_rgba(15,23,42,.55)] dark:border-white/10 dark:bg-slate-900/75 sm:p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-xs font-black text-amber-900 dark:bg-amber-200/10 dark:text-amber-200">{step.number}</span>
                <h3 className="mt-4 font-serif text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="apologetics_guides" className="scroll-mt-28 bg-[#eef1f8] py-16 dark:bg-white/[.025]" aria-labelledby="guides-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[.2em] text-blue-800 dark:text-amber-300">Guías de estudio</p>
              <h2 id="guides-title" className="mt-2 font-serif text-3xl font-bold sm:text-4xl">Elige una conversación para profundizar</h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">Cada ficha resume fuentes identificables, referencias para leer y preguntas abiertas. Consulta la fuente original antes de usar una cita.</p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {apologeticsTopics.map((topic, index) => {
              const Icon = topicIcons[index] ?? BookOpen;
              return (
                <article key={topic.slug} className="group flex min-w-0 flex-col rounded-[1.7rem] border border-slate-200 bg-white p-6 shadow-[0_25px_60px_-48px_rgba(15,23,42,.6)] transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-[0_30px_70px_-42px_rgba(37,99,235,.26)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-slate-900/80 dark:hover:border-amber-200/40">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-950 text-amber-200 dark:bg-amber-200/10"><Icon size={22} aria-hidden="true" /></span>
                    <span className="rounded-full border border-slate-200 px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-slate-500 dark:border-white/10 dark:text-slate-400">{topic.category}</span>
                  </div>
                  <p className="mt-5 text-[10px] font-black uppercase tracking-[.18em] text-blue-800 dark:text-amber-300">{topic.eyebrow}</p>
                  <h3 className="mt-2 font-serif text-2xl font-bold leading-tight">{topic.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{topic.summary}</p>
                  <Link to={`/programas/apologetica/${topic.slug}`} className="mt-6 inline-flex min-h-11 items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm font-extrabold text-blue-800 transition hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/10 dark:text-amber-200 dark:hover:text-amber-100">
                    Abrir guía <ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="apologetics_doctrine" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="quadrangular-title">
        <div className="grid gap-8 overflow-hidden rounded-[2rem] border border-amber-900/10 bg-[#f7f0df] p-6 dark:border-amber-200/10 dark:bg-[#111d31] sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-amber-900 dark:text-amber-200"><Compass size={15} aria-hidden="true" /> Nuestra referencia</span>
            <h2 id="quadrangular-title" className="mt-3 max-w-3xl font-serif text-3xl font-bold leading-tight sm:text-4xl">Jesús, centro de la fe cuadrangular</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-700 dark:text-slate-200">La Iglesia Cuadrangular resume la misión de Jesús en cuatro énfasis: Salvador, Bautizador con el Espíritu Santo, Sanador y Rey que viene. Úsalos como marco para conocer mejor a Cristo, no como etiquetas para encasillar a otras personas.</p>
            <ul className="mt-5 grid gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100 sm:grid-cols-2">
              {['Jesús Salvador', 'Jesús Bautizador con el Espíritu Santo', 'Jesús Sanador', 'Jesús Rey que viene'].map((item) => <li key={item} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-300" />{item}</li>)}
            </ul>
          </div>
          <Link to="/nosotros/doctrina" className="inline-flex min-h-12 items-center justify-center gap-2 justify-self-start rounded-full bg-blue-950 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-200 dark:text-slate-950 dark:hover:bg-amber-100 lg:justify-self-end">
            Conocer nuestra doctrina <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="apologetics_sources" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-20 sm:px-6 lg:px-8" aria-label="Fuentes y uso de las guías">
        <div className="rounded-3xl border border-slate-200 bg-white/75 p-5 dark:border-white/10 dark:bg-white/[.035] sm:p-7">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-xl bg-emerald-100 p-2 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200"><BookOpen size={18} aria-hidden="true" /></span>
            <div>
              <h2 className="font-serif text-xl font-bold">Fuentes visibles y límites claros</h2>
              <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">Las fuentes institucionales describen la doctrina que una organización publica; las fuentes académicas y de colección documentan estudios o piezas concretas. Ninguna página sustituye la conversación ni convierte una inferencia científica o histórica en una prueba automática de una afirmación de fe.</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400"><UsersRound size={14} aria-hidden="true" /> Material de formación · Fuentes revisadas el {APOLOGETICS_REVIEW_DATE} · <Link to="/contacto" className="font-bold text-blue-800 underline underline-offset-2 dark:text-amber-200">Consultar al equipo pastoral</Link></p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
