import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, BookOpen, CheckCircle2, Clock3, Download,
  GraduationCap, Laptop, Search, Sparkles, Users, WifiOff,
} from 'lucide-react';
import { fetchProgramCatalog } from '../../features/study-programs/service';
import type { StudyProgram, StudyProgramType } from '../../features/study-programs/types';
import ApologeticsProgramSection from '../../features/study-programs/ApologeticsProgramSection';
import { Marquee } from '../../components/ui/magicui/marquee';
import { ProgressiveBlur } from '../../components/ui/magicui/progressive-blur';
import { MagicCard } from '../../components/ui/magicui/magic-card';

const typeDetails: Record<StudyProgramType, { label: string; description: string; icon: typeof Users }> = {
  community_group: { label: 'Grupos en comunidad', description: 'Encuentros con facilitador, calendario y acompañamiento.', icon: Users },
  self_guided: { label: 'A tu ritmo', description: 'Avanza paso a paso sin depender de un horario o docente.', icon: Laptop },
  facilitated: { label: 'Con acompañamiento', description: 'Contenido flexible con una persona que orienta el proceso.', icon: GraduationCap },
  downloadable: { label: 'Para descargar', description: 'Guías y materiales que puedes utilizar incluso sin conexión.', icon: Download },
};

const modalityLabel = {
  online: 'En línea', in_person: 'Presencial', hybrid: 'Híbrido', offline_package: 'Sin conexión',
};

function ProgramCard({ program }: { program: StudyProgram }) {
  const details = typeDetails[program.program_type];
  const TypeIcon = details.icon;
  const parsedLessonCount = Number(program.lesson_count);
  const lessonCount = Number.isFinite(parsedLessonCount) && parsedLessonCount > 0 ? Math.floor(parsedLessonCount) : 0;
  return (
    <MagicCard className="rounded-[2rem]">
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative flex min-h-[27rem] flex-col overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/75 shadow-[0_24px_70px_-45px_rgba(15,23,42,.45)] backdrop-blur-xl transition hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-[0_30px_80px_-40px_rgba(37,99,235,.35)] dark:border-white/10 dark:bg-slate-900/65"
    >
      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
        {program.cover_image_url ? (
          <img src={program.cover_image_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center"><BookOpen className="h-16 w-16 text-white/25" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/45 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
            <TypeIcon size={13} /> {details.label}
          </span>
          {program.is_featured && <span className="rounded-full bg-amber-400 px-3 py-1.5 text-[11px] font-black text-slate-950">Destacado</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[.12em] text-slate-500 dark:text-slate-400">
          <span>{program.category}</span><span className="h-1 w-1 rounded-full bg-amber-400" /><span>{program.audience}</span>
        </div>
        <h2 className="font-serif text-2xl font-bold leading-tight text-slate-950 transition group-hover:text-blue-700 dark:text-white dark:group-hover:text-amber-300">{program.title}</h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{program.summary || program.description}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2 dark:bg-white/5"><Laptop size={14} />{modalityLabel[program.modality]}</span>
          <span className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2 dark:bg-white/5"><BookOpen size={14} />{lessonCount.toLocaleString('es')} {lessonCount === 1 ? 'lección' : 'lecciones'}</span>
          {program.duration_label && <span className="col-span-2 flex items-center gap-2 px-1 pt-1"><Clock3 size={14} />{program.duration_label}</span>}
        </div>
        <Link to={`/programas/${program.source === 'study_programs' ? program.slug : program.id}`} className="mt-auto flex items-center justify-between border-t border-slate-200 pt-5 font-bold text-blue-700 dark:border-white/10 dark:text-amber-300">
          Ver programa <ArrowRight size={18} className="transition group-hover:translate-x-1" />
        </Link>
      </div>
    </motion.article>
    </MagicCard>
  );
}

export default function ProgramsOverview() {
  const [programs, setPrograms] = useState<StudyProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compatibilityMode, setCompatibilityMode] = useState(false);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | StudyProgramType>('all');
  const activeProgramTypes = useMemo(
    () => (Object.keys(typeDetails) as StudyProgramType[]).filter((programType) => programs.some((program) => program.program_type === programType)),
    [programs],
  );

  useEffect(() => {
    let active = true;
    fetchProgramCatalog()
      .then((result) => {
        if (!active) return;
        setPrograms(result.programs);
        setCompatibilityMode(result.compatibilityMode);
      })
      .catch((reason: unknown) => {
        console.error('No fue posible cargar el catálogo de programas.', reason);
        if (active) setError('No pudimos cargar los programas en este momento. Inténtalo nuevamente.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es');
    return programs.filter((program) => {
      const matchesType = type === 'all' || program.program_type === type;
      const haystack = `${program.title} ${program.summary} ${program.category} ${program.audience} ${program.tags.join(' ')}`.toLocaleLowerCase('es');
      return matchesType && (!normalized || haystack.includes(normalized));
    });
  }, [programs, query, type]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-950 dark:bg-[#030817] dark:text-white">
      <section id="programs_hero" className="relative isolate scroll-mt-28 px-4 pb-20 pt-16 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,.2),transparent_32%),radial-gradient(circle_at_80%_10%,rgba(245,158,11,.13),transparent_28%)]" />
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-white/20 bg-gradient-to-br from-[#0b1f52] via-[#172f78] to-[#07122f] px-6 py-14 text-white shadow-[0_35px_100px_-35px_rgba(20,45,120,.65)] sm:px-10 lg:px-14">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_.75fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-amber-200"><Sparkles size={14} /> Crecer juntos</span>
              <h1 className="mt-6 max-w-3xl font-serif text-4xl font-bold leading-[1.05] sm:text-6xl">Estudia la Biblia y crece junto a la comunidad.</h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-blue-100/85 sm:text-lg">Explora estudios capítulo a capítulo, guías temáticas y programas para aprender en comunidad. Iremos incorporando nuevos contenidos con pasajes y fuentes para seguir profundizando.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
              <div className="rounded-2xl bg-white/10 p-4"><strong className="text-3xl">{loading ? '…' : error ? '—' : programs.length}</strong><span className="mt-1 block text-xs text-blue-100">programas publicados</span></div>
              <div className="rounded-2xl bg-white/10 p-4"><strong className="text-3xl">{loading ? '…' : error ? '—' : activeProgramTypes.length}</strong><span className="mt-1 block text-xs text-blue-100">formatos activos</span></div>
              <div className="col-span-2 flex items-center gap-3 rounded-2xl bg-amber-300/10 p-4 text-sm text-amber-100"><CheckCircle2 size={20} /> Lectura, estudio y formación para avanzar paso a paso</div>
            </div>
          </div>
        </div>
      </section>

      {!loading && !error && programs.length > 1 && <section aria-label="Temas de los programas publicados" className="mx-auto -mt-8 mb-12 max-w-7xl px-4 sm:px-6 lg:px-8"><Marquee label="Programas publicados" className="[--duration:36s]" pauseOnHover>{programs.map((program) => <span key={program.id} className="rounded-full border border-blue-900/10 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">{program.title}</span>)}</Marquee></section>}

      <section id="programs_bible_study" className="mx-auto -mt-7 max-w-7xl scroll-mt-28 px-4 pb-14 sm:px-6 lg:px-8" aria-labelledby="bible-study-title">
        <Link to="/programas/estudio-biblico" className="group relative block overflow-hidden rounded-[2rem] border border-amber-900/15 bg-[#f7f0df] p-6 shadow-[0_28px_80px_-55px_rgba(31,41,55,.65)] transition hover:-translate-y-1 hover:shadow-[0_34px_90px_-55px_rgba(31,41,55,.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-200/15 dark:bg-[#111d31] sm:p-9">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border border-amber-800/10 bg-[radial-gradient(circle,rgba(206,163,70,.28),transparent_68%)] dark:border-amber-200/10 dark:bg-[radial-gradient(circle,rgba(240,206,135,.16),transparent_68%)]" />
          <div className="relative grid items-center gap-7 md:grid-cols-[1fr_auto]">
            <div><span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-amber-900 dark:text-amber-200"><BookOpen size={14} /> Estudio bíblico · en crecimiento</span><h2 id="bible-study-title" className="mt-3 max-w-3xl font-serif text-3xl leading-tight sm:text-4xl">Lee cada libro y explora sus capítulos.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Abre cada pasaje en el lector bíblico y consulta las guías disponibles, conectadas con el Atlas, la Enciclopedia y la Cronología. Los estudios se incorporan por etapas, con referencias y fuentes revisadas.</p><div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"><span className="rounded-full border border-amber-900/10 bg-white/70 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">Lectura por libros</span><span className="rounded-full border border-amber-900/10 bg-white/70 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">Guías por capítulo</span><span className="rounded-full border border-amber-900/10 bg-white/70 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">Referencias conectadas</span></div></div>
            <span className="inline-flex items-center justify-center gap-2 justify-self-start rounded-full bg-gradient-to-r from-[#9a6517] via-[#d6aa4d] to-[#9a6517] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-amber-900/15 transition group-hover:gap-3 group-hover:brightness-105 dark:from-[#f0d899] dark:via-[#f8e9bd] dark:to-[#c89d42] dark:text-slate-950 md:justify-self-end">Explorar libros y capítulos <ArrowRight size={17} /></span>
          </div>
        </Link>
      </section>

      <ApologeticsProgramSection />

      <section id="programs_grid" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-24 sm:px-6 lg:px-8" aria-labelledby="programs-catalog-title">
        <div className="-mt-8 mb-10 rounded-[1.75rem] border border-slate-200/80 bg-white/80 p-4 shadow-xl shadow-slate-900/5 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
              <span className="sr-only">Buscar programas</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por tema, audiencia o nombre…" className="h-13 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-950" />
            </label>
          </div>
        </div>

        <div id="programs_categories" className="mb-8 scroll-mt-28" aria-labelledby="programs-formats-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-amber-900 dark:text-amber-200">Programas publicados</p><h2 id="programs-formats-title" className="mt-1 font-serif text-2xl">Elige cómo quieres aprender</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Mostramos los formatos que ya tienen contenido disponible.</p></div>
            <button type="button" aria-pressed={type === 'all'} aria-controls="programs_grid" onClick={() => setType('all')} className={`min-h-11 rounded-full border px-4 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${type === 'all' ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400 dark:border-white/15 dark:bg-white/5 dark:text-slate-200'}`}>Todos los formatos</button>
          </div>
          {loading ? <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/5" />)}</div> : error ? <p className="rounded-2xl border border-amber-300/40 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-400/10 dark:text-amber-100">No se pudieron cargar los formatos ahora.</p> : activeProgramTypes.length ? <div className="relative">
            <div className="flex gap-3 overflow-x-auto pb-3 pr-6 snap-x snap-mandatory sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 sm:pr-0 lg:grid-cols-4">
            {activeProgramTypes.map((value) => {
              const details = typeDetails[value];
              const Icon = details.icon;
              const count = programs.filter((program) => program.program_type === value).length;
              return <button key={value} type="button" aria-pressed={type === value} aria-controls="programs_grid" onClick={() => setType(value)} className={`min-h-32 min-w-[min(82vw,18rem)] snap-start rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 motion-reduce:transform-none motion-reduce:transition-none sm:min-w-0 ${type === value ? 'border-blue-700 bg-blue-50 shadow-sm dark:border-amber-200/50 dark:bg-amber-200/10' : 'border-slate-200 bg-white/65 hover:border-blue-300 dark:border-white/10 dark:bg-white/5'}`}><span className="flex items-start justify-between gap-3"><Icon className="text-blue-700 dark:text-amber-300" aria-hidden="true" /><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">{count}</span></span><strong className="mt-3 block text-sm">{details.label}</strong><span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">{details.description}</span></button>;
            })}
            </div><ProgressiveBlur position="left" height="2.5rem" className="sm:hidden" /><ProgressiveBlur position="right" height="2.5rem" className="sm:hidden" />
          </div> : <p className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-5 text-sm text-slate-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-300">Aún no hay programas publicados por formato. Mientras tanto, puedes explorar el estudio bíblico y sus guías disponibles.</p>}
        </div>

        <div>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-amber-900 dark:text-amber-200">Catálogo</p><h2 id="programs-catalog-title" className="mt-1 font-serif text-3xl">Programas para seguir aprendiendo</h2></div><p aria-live="polite" className="text-xs font-semibold text-slate-500 dark:text-slate-400">{loading ? 'Cargando programas…' : error ? 'Catálogo temporalmente no disponible' : `${filtered.length} ${filtered.length === 1 ? 'resultado' : 'resultados'}`}</p></div>
        {compatibilityMode && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300/40 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-400/10 dark:text-amber-100">
            <WifiOff className="mt-0.5 shrink-0" size={18} /><p>Mostrando los recursos existentes en modo de compatibilidad. Al instalar la migración, se habilitarán grupos, cohortes, progreso sincronizado y material privado del facilitador.</p>
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[27rem] animate-pulse rounded-[2rem] bg-slate-200/70 dark:bg-white/5" />)}</div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-10 text-center text-red-800 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-100"><p>{error}</p><button onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-bold text-white">Reintentar</button></div>
        ) : filtered.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map((program) => <ProgramCard key={`${program.source}-${program.id}`} program={program} />)}</div>
        ) : programs.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-white/15 dark:bg-white/5"><BookOpen className="mx-auto mb-4 text-amber-700 dark:text-amber-200" size={42} /><h3 className="font-serif text-2xl font-bold">Estamos preparando nuevos programas</h3><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">Las guías bíblicas disponibles se consultan desde el estudio por libros y capítulos.</p><Link to="/programas/estudio-biblico" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue-800 px-5 text-sm font-bold text-white transition hover:bg-blue-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-200 dark:text-slate-950 dark:hover:bg-amber-100">Explorar el estudio bíblico <ArrowRight size={16} /></Link></div>
        ) : (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-white/15 dark:bg-white/5"><Search className="mx-auto mb-4 text-slate-400" size={38} /><h3 className="font-serif text-2xl font-bold">No encontramos coincidencias</h3><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Prueba con otra búsqueda o vuelve a ver todos los programas.</p><button type="button" onClick={() => { setQuery(''); setType('all'); }} className="mt-5 min-h-11 rounded-full border border-slate-300 px-5 text-sm font-bold transition hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/15">Ver todos los programas</button></div>
        )}
        </div>
      </section>
    </main>
  );
}
