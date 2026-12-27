import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, Clock3, ExternalLink,
  FileSearch, MessageCircle, ShieldCheck,
} from 'lucide-react';
import { BibleVerseLink } from '../../components/ui/BibleVerseLink';
import { APOLOGETICS_REVIEW_DATE, apologeticsTopics, getApologeticsTopic, type ApologeticsSource } from '../../features/apologetics/content';
import { readingMinutes, topicImage } from '../../features/apologetics/presentation';
import '../../features/apologetics/apologetics.css';

const sourceKinds: Record<ApologeticsSource['kind'], { label: string; className: string }> = {
  comentario: { label: 'Comentario crítico', className: 'bg-orange-100 text-orange-950 dark:bg-orange-300/10 dark:text-orange-200' },
  doctrina: { label: 'Fuente doctrinal', className: 'bg-blue-100 text-blue-900 dark:bg-blue-300/10 dark:text-blue-200' },
  texto: { label: 'Texto primario', className: 'bg-amber-100 text-amber-950 dark:bg-amber-300/10 dark:text-amber-200' },
  estudio: { label: 'Estudio académico', className: 'bg-violet-100 text-violet-900 dark:bg-violet-300/10 dark:text-violet-200' },
  historia: { label: 'Colección histórica', className: 'bg-emerald-100 text-emerald-950 dark:bg-emerald-300/10 dark:text-emerald-200' },
};

function SourceCard({ source }: { source: ApologeticsSource }) {
  const kind = sourceKinds[source.kind];
  const content = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[.1em] ${kind.className}`}>{kind.label}</span>
        {!source.url.startsWith('/') && <ExternalLink size={14} aria-hidden="true" className="text-slate-400" />}
      </div>
      <h3 className="mt-3 font-bold leading-snug text-blue-900 decoration-amber-500/60 underline-offset-4 group-hover:underline dark:text-amber-100">{source.label}</h3>
      <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{source.description}</p>
    </>
  );

  if (source.url.startsWith('/')) {
    return <Link to={source.url} className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/10 dark:bg-slate-900">{content}</Link>;
  }

  return <a href={source.url} target="_blank" rel="noopener noreferrer" className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/10 dark:bg-slate-900">{content}<span className="sr-only"> (se abre en una pestaña nueva)</span></a>;
}

export default function ApologeticsTopic() {
  const { topic: slug } = useParams();
  const topic = getApologeticsTopic(slug);
  const pageTitle = topic ? `${topic.title} · Apologética · Iglesia Jerusalén` : 'Guía de apologética · Iglesia Jerusalén';

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => { document.title = pageTitle; });
    return () => window.cancelAnimationFrame(frame);
  }, [pageTitle]);

  if (!topic) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#f7f8fc] px-4 text-slate-950 dark:bg-[#030817] dark:text-white">
        <div className="max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-white/10 dark:bg-slate-900">
          <h1 className="font-serif text-3xl font-bold">No encontramos esta guía</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Vuelve al índice de apologética para elegir una guía disponible.</p>
          <Link to="/programas/apologetica" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-950 px-5 py-2.5 text-sm font-bold text-white dark:bg-amber-200 dark:text-slate-950"><ArrowLeft size={16} aria-hidden="true" /> Ver las guías</Link>
        </div>
      </main>
    );
  }

  const currentIndex = apologeticsTopics.findIndex((item) => item.slug === topic.slug);
  const previous = apologeticsTopics[(currentIndex - 1 + apologeticsTopics.length) % apologeticsTopics.length];
  const next = apologeticsTopics[(currentIndex + 1) % apologeticsTopics.length];
  const canonical = `https://www.iecejerusalen.com/programas/apologetica/${topic.slug}`;

  return (
    <div className="apologetics min-h-screen text-slate-950 dark:text-white">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={topic.summary} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${topic.title} · Iglesia Jerusalén`} />
        <meta property="og:description" content={topic.summary} />
        <meta property="og:url" content={canonical} />
        <link rel="canonical" href={canonical} />
      </Helmet>

      <section className="relative isolate px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_17%_4%,rgba(37,99,235,.14),transparent_28%),radial-gradient(circle_at_87%_0%,rgba(245,158,11,.13),transparent_24%)]" />
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Link to="/programas" className="rounded-sm underline-offset-4 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:hover:text-amber-200">Programas</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <Link to="/programas/apologetica" className="rounded-sm underline-offset-4 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:hover:text-amber-200">Apologética</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page" className="max-w-full truncate text-slate-700 dark:text-slate-200">{topic.shortTitle}</span>
          </nav>
          <div className="apo-reader-hero mt-7 grid gap-8 rounded-[1.3rem] border border-white/15 bg-[#0a1e38] p-6 text-white shadow-[0_35px_100px_-35px_rgba(20,45,120,.58)] sm:p-9 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-end lg:p-12">
            <img src={topicImage(topic.slug)} alt="" width="1536" height="1024" fetchPriority="high" aria-hidden="true" sizes="(max-width: 768px) 100vw, 1280px" srcSet={`${topicImage(topic.slug).replace('.webp', '-768.webp')} 768w, ${topicImage(topic.slug)} 1536w`} />
            <div>
              <p className="text-xs font-black uppercase tracking-[.19em] text-amber-200">{topic.eyebrow} <span className="mx-1 text-blue-100/50">·</span> {topic.category}</p>
              <h1 className="mt-4 max-w-4xl font-serif text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">{topic.title}</h1>
              <p className="mt-5 max-w-3xl text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">{topic.intro}</p>
              <div className="apo-reader-meta"><span><Clock3 size={14} aria-hidden="true" /> {readingMinutes(topic)} min de lectura estimada</span><span>{topic.sections.length} secciones</span><span>Ilustración conceptual · IA</span></div>
            </div>
            <div className="hidden rounded-2xl border border-white/15 bg-white/[.07] p-4 sm:p-5 lg:block">
              <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[.16em] text-amber-200"><FileSearch size={14} aria-hidden="true" /> Fuentes consultadas</span>
              <p className="mt-3 font-serif text-3xl font-bold">{topic.sources.length}</p>
              <p className="mt-1 text-xs leading-5 text-blue-100/80">referencias identificadas y descritas en esta ficha</p>
              <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-blue-100/70">Revisión: {APOLOGETICS_REVIEW_DATE}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-7 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-10 lg:px-8">
        <details className="apo-mobile-toc lg:hidden">
          <summary>Explorar el contenido de esta guía <ChevronDown size={17} aria-hidden="true" /></summary>
          <nav aria-label="Contenido de la guía en móvil"><ol>{topic.sections.map((section) => <li key={section.id}><a href={`#${section.id}`} className="apo-reader-toc-link">{section.title}</a></li>)}<li><a href="#fuentes" className="apo-reader-toc-link">Fuentes y lecturas críticas</a></li></ol></nav>
        </details>
        <article className="min-w-0">
          <section className="rounded-3xl border border-blue-200/70 bg-blue-50/75 p-5 dark:border-blue-300/10 dark:bg-blue-300/[.06] sm:p-7" aria-labelledby="guide-summary-title">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-white p-2.5 text-blue-900 dark:bg-white/10 dark:text-amber-200"><BookOpen size={18} aria-hidden="true" /></span>
              <div>
                <h2 id="guide-summary-title" className="font-serif text-xl font-bold">Resumen para estudiar</h2>
                <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-200">{topic.summary}</p>
                <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">Lee la explicación de la tradición como descripción de una fuente institucional. La comparación bíblica expresa el marco de fe de Iglesia Jerusalén; son dos funciones distintas.</p>
              </div>
            </div>
          </section>

          <section className="mt-7 rounded-3xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/75 sm:p-7" aria-labelledby="reading-path-title">
            <p className="text-[10px] font-black uppercase tracking-[.17em] text-blue-800 dark:text-amber-300">Ruta de lectura</p>
            <h2 id="reading-path-title" className="mt-2 font-serif text-2xl font-bold">Pasajes para revisar en contexto</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {topic.readingPath.map((reading, index) => (
                <div key={reading.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[.035]">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.13em] text-slate-500 dark:text-slate-400"><span className="text-amber-700 dark:text-amber-300">0{index + 1}</span>{reading.title}</div>
                  <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{reading.purpose}</p>
                  <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-xs font-bold text-blue-800 dark:text-amber-200" aria-label={`Referencias: ${reading.references.join(', ')}`}>
                    {reading.references.map((reference) => <BibleVerseLink key={reference} reference={reference} className="underline decoration-amber-500/60 underline-offset-2" />)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-8 space-y-5">
            {topic.sections.map((section) => (
              <section key={section.id} id={section.id} className="apo-reader-section scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-50px_rgba(15,23,42,.55)] dark:border-white/10 dark:bg-slate-900/75 sm:p-7 lg:p-8">
                <p className="text-[10px] font-black uppercase tracking-[.17em] text-blue-800 dark:text-amber-300">{section.eyebrow}</p>
                <h2 className="mt-2 font-serif text-2xl font-bold leading-tight sm:text-3xl">{section.title}</h2>
                <div className="mt-4 max-w-3xl space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-200 sm:text-[15px]">
                  {section.paragraphs.map((paragraph, index) => <p key={`${section.id}-p${index}`}>{paragraph}</p>)}
                </div>
                {section.bullets && (
                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {section.bullets.map((bullet) => <li key={bullet} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-700 dark:bg-white/[.035] dark:text-slate-200"><Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300" />{bullet}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <section className="mt-7 rounded-3xl border border-amber-300/70 bg-[#fffaf0] p-5 dark:border-amber-200/15 dark:bg-amber-200/[.045] sm:p-7" aria-labelledby="questions-title">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-amber-100 p-2.5 text-amber-950 dark:bg-amber-200/10 dark:text-amber-200"><MessageCircle size={18} aria-hidden="true" /></span>
              <div className="min-w-0">
                <h2 id="questions-title" className="font-serif text-2xl font-bold">Preguntas que abren conversación</h2>
                <ul className="mt-4 space-y-3">
                  {topic.questions.map((question) => <li key={question} className="flex items-start gap-2 text-sm leading-6 text-slate-700 dark:text-slate-200"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-700 dark:bg-amber-300" />{question}</li>)}
                </ul>
              </div>
            </div>
          </section>

          <section className="mt-7 rounded-3xl border border-rose-200 bg-rose-50/60 p-5 dark:border-rose-200/10 dark:bg-rose-200/[.035] sm:p-7" aria-labelledby="cautions-title">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-xl bg-white p-2.5 text-rose-800 dark:bg-white/10 dark:text-rose-200"><ShieldCheck size={18} aria-hidden="true" /></span>
              <div>
                <h2 id="cautions-title" className="font-serif text-xl font-bold">Límites y errores que conviene evitar</h2>
                <ul className="mt-4 space-y-3">
                  {topic.cautions.map((caution) => <li key={caution} className="flex items-start gap-2 text-sm leading-6 text-slate-700 dark:text-slate-200"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600 dark:bg-rose-300" />{caution}</li>)}
                </ul>
              </div>
            </div>
          </section>

          <section id="fuentes" className="scroll-mt-28 mt-9" aria-labelledby="sources-title">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[.18em] text-blue-800 dark:text-amber-300">Comprobación</p>
                <h2 id="sources-title" className="mt-2 font-serif text-3xl font-bold">Fuentes para continuar</h2>
              </div>
              <p className="max-w-xl text-xs leading-5 text-slate-500 dark:text-slate-400">Cada ficha indica qué tipo de fuente es y qué puede respaldar. Consulta el documento original antes de citarlo.</p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {topic.sources.filter((source) => source.kind !== 'comentario').map((source) => <SourceCard key={source.url} source={source} />)}
            </div>
            {topic.sources.some((source) => source.kind === 'comentario') && <div className="mt-8 border-t border-slate-200 pt-2 dark:border-white/10">
              <h3 className="apo-source-group-label">Lecturas críticas y argumentos para examinar</h3>
              <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-300">Estas publicaciones expresan opiniones y argumentos de sus autores. Cada ficha señala su enfoque y sus límites; su inclusión no implica adoptar todas sus afirmaciones.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">{topic.sources.filter((source) => source.kind === 'comentario').map((source) => <SourceCard key={source.url} source={source} />)}</div>
            </div>}
          </section>

          <div className="mt-9 rounded-3xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900/75 sm:p-6">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Material de formación de Iglesia Jerusalén · Fuentes consultadas el {APOLOGETICS_REVIEW_DATE}.</p>
            <Link to="/programas/apologetica" className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-extrabold text-blue-800 underline decoration-amber-500/60 underline-offset-4 dark:text-amber-200"><ArrowLeft size={16} aria-hidden="true" /> Volver al índice de apologética</Link>
          </div>
        </article>

        <aside className="hidden lg:block">
          <nav aria-label="Contenido de la guía" className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900/80 lg:sticky lg:top-28">
            <h2 className="px-2 text-[10px] font-black uppercase tracking-[.17em] text-slate-500 dark:text-slate-400">En esta guía</h2>
            <ol className="mt-3 space-y-1">
              {topic.sections.map((section) => <li key={section.id}><a href={`#${section.id}`} className="block rounded-xl px-3 py-2 text-xs font-semibold leading-5 text-slate-700 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-white">{section.title}</a></li>)}
              <li><a href="#questions-title" className="block rounded-xl px-3 py-2 text-xs font-semibold leading-5 text-slate-700 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-white">Preguntas para dialogar</a></li>
              <li><a href="#fuentes" className="block rounded-xl px-3 py-2 text-xs font-semibold leading-5 text-slate-700 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-white">Fuentes citadas</a></li>
            </ol>
            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10">
              <Link to="/nosotros/doctrina" className="flex min-h-10 items-center justify-between gap-2 rounded-xl px-3 text-xs font-bold text-blue-800 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-amber-200 dark:hover:bg-white/5">Nuestra doctrina <ArrowRight size={14} aria-hidden="true" /></Link>
              <p className="mt-2 flex items-start gap-2 px-3 text-[11px] leading-5 text-slate-500 dark:text-slate-400"><BookOpen size={13} aria-hidden="true" className="mt-0.5 shrink-0" />Las referencias bíblicas abren el lector del sitio en otra pestaña.</p>
            </div>
          </nav>
        </aside>
      </div>

      <nav aria-label="Otras guías de apologética" className="border-t border-slate-200 bg-white/70 py-8 dark:border-white/10 dark:bg-white/[.025]">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:px-8">
          <Link to={`/programas/apologetica/${previous.slug}`} className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/10 dark:bg-slate-900"><span className="flex items-center gap-3"><ArrowLeft size={17} aria-hidden="true" className="text-blue-800 dark:text-amber-200" /><span><span className="block text-[10px] font-bold uppercase tracking-[.12em] text-slate-600 dark:text-slate-300">Guía anterior</span><span className="mt-1 block text-sm font-bold">{previous.shortTitle}</span></span></span><ChevronRight size={15} aria-hidden="true" className="rotate-180 text-slate-400" /></Link>
          <Link to={`/programas/apologetica/${next.slug}`} className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/10 dark:bg-slate-900"><span><span className="block text-[10px] font-bold uppercase tracking-[.12em] text-slate-600 dark:text-slate-300">Siguiente guía</span><span className="mt-1 block text-sm font-bold">{next.shortTitle}</span></span><ArrowRight size={17} aria-hidden="true" className="text-blue-800 transition group-hover:translate-x-1 dark:text-amber-200" /></Link>
        </div>
      </nav>
    </div>
  );
}
