import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, BookOpen, Camera, ChevronLeft, ChevronRight, Church, Compass, Database, Globe2,
  Languages, Map as MapIcon, MapPin, RefreshCw, Users, X,
} from 'lucide-react';
import { supabase } from '../../config/supabase';
import type { Mission } from '../../types';
import { AnimeStaggerGrid } from '../../components/animations/AnimeWrappers';
import { fetchJoshuaProject, formatMissionNumber } from '../../features/missions/joshuaProject';
import type { JoshuaRecord } from '../../features/missions/types';
import PremiumMissionsHero from './components/PremiumMissionsHero';
import { MISSIONS_2026_PHOTOS, getFallbackEventImage, type ChurchPhoto2026 } from '../../data/churchPhotos2026';

type MissionPhotoCategory = 'all' | 'misiones-bucay' | 'aniversario-evangelismo-misiones';

const explorationLinks = [
  { to: '/misiones/local', label: 'Misión local', description: 'Obras verificadas en Milagro y nuestra comunidad.', icon: Church, tone: 'emerald' },
  { to: '/misiones/nacional', label: 'Ecuador', description: 'Proyectos nacionales publicados por la iglesia.', icon: MapPin, tone: 'amber' },
  { to: '/misiones/continentes', label: 'Continentes', description: 'Panorama mundial y prioridades regionales.', icon: Globe2, tone: 'blue' },
  { to: '/misiones/paises', label: 'Países', description: 'Contexto demográfico y avance por nación.', icon: MapIcon, tone: 'violet' },
  { to: '/misiones/pueblos', label: 'Pueblos', description: 'Grupos étnicos para aprender, orar y servir.', icon: Users, tone: 'rose' },
  { to: '/misiones/idiomas', label: 'Idiomas', description: 'Lenguas y acceso a recursos del evangelio.', icon: Languages, tone: 'cyan' },
] as const;

const toneClasses = {
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-300',
  violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-300',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-300',
  cyan: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
};

const MissionCard = ({ mission }: { mission: Mission }) => {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedFallback, setFailedFallback] = useState(false);
  const goal = Number(mission.goal_amount) || 0;
  const current = Number(mission.current_amount) || 0;
  const progress = goal > 0 ? Math.min(100, Math.round((current / goal) * 100)) : null;
  const fallbackImage = getFallbackEventImage(mission.title, 'misiones');
  const imageSrc =
    !failedPrimary && mission.image_url
      ? mission.image_url
      : !failedFallback
        ? fallbackImage
        : null;

  return (
    <article className="group overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 shadow-[0_18px_60px_-38px_rgba(15,23,42,.45)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={mission.title}
            loading="lazy"
            onError={() => {
              if (!failedPrimary && mission.image_url) {
                setFailedPrimary(true);
              } else {
                setFailedFallback(true);
              }
            }}
            className="h-full w-full object-cover transition duration-700 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="grid h-full place-items-center"><Compass className="text-slate-300" size={42} /></div>
        )}
        <span className="absolute left-4 top-4 rounded-full border border-white/60 bg-white/85 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-800 backdrop-blur-md">
          {mission.scope === 'national' ? 'Ecuador' : mission.scope === 'international' ? 'Internacional' : 'Local'}
        </span>
      </div>
      <div className="p-6">
        <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300"><MapPin size={13} /> {mission.location || mission.city || 'Ubicación por confirmar'}</p>
        <h3 className="mt-3 font-serif text-2xl font-black text-slate-900 dark:text-white">{mission.title}</h3>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">{mission.description || 'El equipo de misiones actualizará pronto la descripción de este proyecto.'}</p>
        {progress != null && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-[11px] font-bold text-slate-500"><span>Financiamiento registrado</span><span>{progress}%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500" style={{ width: `${progress}%` }} /></div>
          </div>
        )}
      </div>
    </article>
  );
};

export default function Missions() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [missionsError, setMissionsError] = useState<string | null>(null);
  const [dailyPeople, setDailyPeople] = useState<JoshuaRecord | null>(null);
  const [dailyLoading, setDailyLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [photoFilter, setPhotoFilter] = useState<MissionPhotoCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxDialogRef = useRef<HTMLDivElement>(null);
  const lightboxCloseBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
    const load = async () => {
      setLoading(true);
      const {data,error} = await supabase.from('missions')
        .select('id, title, description, location, goal_amount, current_amount, image_url, status, scope, country_code, region, city, is_published, metadata, start_date, end_date, created_at, updated_at')
        .eq('is_published', true).order('created_at', { ascending: false });
      if(error) setMissionsError('Los proyectos de la iglesia no están disponibles en este momento.');
      else setMissions((data || []) as Mission[]);
      setLoading(false);
    };
    void load();
    void fetchJoshuaProject({resource:'daily',limit:1})
      .then(result=>setDailyPeople(result.records[0] || null))
      .catch(()=>setDailyPeople(null))
      .finally(()=>setDailyLoading(false));
  }, []);

  const activeMissions = missions.filter((mission) => mission.status === 'active');
  const countries = new Set(missions.map((mission) => mission.country_code).filter(Boolean)).size;

  const missionPhotoCategories = useMemo(() => {
    const bucayCount = MISSIONS_2026_PHOTOS.filter((p) => p.categorySlug === 'misiones-bucay').length;
    const evangelismoCount = MISSIONS_2026_PHOTOS.filter((p) => p.categorySlug === 'aniversario-evangelismo-misiones').length;
    return [
      { id: 'all' as const, label: 'Todas', count: MISSIONS_2026_PHOTOS.length },
      { id: 'misiones-bucay' as const, label: 'Misiones Bucay', count: bucayCount },
      { id: 'aniversario-evangelismo-misiones' as const, label: 'Aniversario de Evangelismo y Misiones', count: evangelismoCount },
    ];
  }, []);

  const visibleMissionPhotos: ChurchPhoto2026[] = useMemo(() => {
    if (photoFilter === 'all') return MISSIONS_2026_PHOTOS;
    return MISSIONS_2026_PHOTOS.filter((photo) => photo.categorySlug === photoFilter);
  }, [photoFilter]);

  const activeLightboxPhoto =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < visibleMissionPhotos.length
      ? visibleMissionPhotos[lightboxIndex]
      : null;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrevPhoto = useCallback(() => {
    if (visibleMissionPhotos.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : prev === 0 ? visibleMissionPhotos.length - 1 : prev - 1
    );
  }, [visibleMissionPhotos.length]);

  const showNextPhoto = useCallback(() => {
    if (visibleMissionPhotos.length <= 1) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % visibleMissionPhotos.length
    );
  }, [visibleMissionPhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = window.requestAnimationFrame(() => lightboxCloseBtnRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrevPhoto();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNextPhoto();
      } else if (event.key === 'Tab' && lightboxDialogRef.current) {
        const focusable = Array.from(
          lightboxDialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.getClientRects().length > 0);
        if (focusable.length === 0) {
          event.preventDefault();
          lightboxDialogRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !lightboxDialogRef.current.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !lightboxDialogRef.current.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.requestAnimationFrame(() => previousFocusRef.current?.focus());
    };
  }, [lightboxIndex, closeLightbox, showPrevPhoto, showNextPhoto]);
  return (
    <>
      <Helmet>
        <title>Misiones | Iglesia Jerusalén</title>
        <meta name="description" content="Conoce la obra misionera de Iglesia Jerusalén y explora datos de pueblos, países e idiomas con atribución a Joshua Project." />
      </Helmet>
      <div className="relative min-h-screen overflow-hidden bg-slate-50 pb-24 dark:bg-slate-950">
        <div className="pointer-events-none absolute -left-56 top-96 h-[32rem] w-[32rem] rounded-full bg-amber-300/15 blur-[130px]" />

        <div className="px-4 pt-8 md:px-8 md:pt-12">
          <div className="mx-auto max-w-7xl">
            <PremiumMissionsHero missions={missions} loading={loading} error={missionsError} />
          </div>
        </div>

        {missions.length>0 && <section className="relative z-10 mx-auto mt-5 max-w-6xl px-4 md:px-8">
          <div className="grid grid-cols-2 gap-3 rounded-[2rem] border border-white/70 bg-white/75 p-4 shadow-xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/75 md:grid-cols-4">
            {[
              ['Proyectos activos', loading ? '—' : String(activeMissions.length)],
              ['Ámbitos publicados', loading ? '—' : String(new Set(missions.map(m => m.scope || 'local')).size)],
              ['Países registrados', loading ? '—' : String(countries)],
              ['Fuente internacional', 'Joshua Project'],
            ].map(([label, value]) => <div key={label} className="rounded-2xl border border-slate-100 bg-white/60 p-4 dark:border-white/5 dark:bg-slate-950/40"><p className="text-xl font-black text-slate-950 dark:text-white md:text-2xl">{value}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p></div>)}
          </div>
        </section>}

        <section id="missions_fields" className="mx-auto mt-12 max-w-7xl px-4 md:px-8 scroll-mt-28">
          <div className="mb-8 max-w-2xl"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-amber-600">Centro misionero</p><h2 className="mt-3 font-serif text-4xl font-black text-slate-950 dark:text-white">Explora desde lo cercano hasta lo global</h2></div>
          <AnimeStaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {explorationLinks.map(({ to, label, description, icon: Icon, tone }) => (
              <Link key={to} to={to} className="group rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_18px_60px_-42px_rgba(15,23,42,.6)] backdrop-blur-xl transition hover:-translate-y-1 dark:border-white/10 dark:bg-slate-900/70">
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${toneClasses[tone]}`}><Icon size={22} /></div>
                <h3 className="mt-6 font-serif text-2xl font-black text-slate-900 dark:text-white">{label}</h3><p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-amber-700 dark:text-amber-300">Abrir sección <ArrowRight size={14} /></span>
              </Link>
            ))}
          </AnimeStaggerGrid>
        </section>

        <section id="missions_projects" className="mx-auto mt-20 grid max-w-7xl gap-6 px-4 md:px-8 lg:grid-cols-[.85fr_1.15fr] scroll-mt-28">
          <div id="missions_support" className="rounded-[2.2rem] border border-white/10 bg-[#0a1932] p-8 text-white shadow-2xl scroll-mt-28">
            <div className="flex items-center gap-2 text-amber-300"><Database size={17} /><span className="text-[10px] font-extrabold uppercase tracking-[.18em]">Enfoque de oración</span></div>
            {dailyPeople ? <>
              <h2 className="mt-5 font-serif text-4xl font-black">{dailyPeople.name}</h2>
              <p className="mt-2 text-sm font-bold text-amber-300">{[dailyPeople.country, dailyPeople.continent].filter(Boolean).join(' · ') || 'Contexto global'}</p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/5 p-4"><p className="text-2xl font-black">{formatMissionNumber(dailyPeople.population)}</p><p className="text-[10px] uppercase tracking-wider text-slate-400">Población estimada</p></div>
                <div className="rounded-2xl bg-white/5 p-4"><p className="text-2xl font-black">{dailyPeople.evangelicalPercent == null ? 'No disponible' : `${dailyPeople.evangelicalPercent}%`}</p><p className="text-[10px] uppercase tracking-wider text-slate-400">Evangélicos estimados</p></div>
              </div>
              <Link to="/misiones/pueblos" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-amber-300">Ver contexto y orar <ArrowRight size={15} /></Link>
            </> : <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-5"><p className="font-bold">Oración por las misiones</p><p className="mt-2 text-sm text-slate-300">{dailyLoading ? 'Cargando…' : 'Elige un país en el planeta para orar por su comunidad.'}</p></div>}
          </div>
          <div>
            <div className="mb-5 flex items-end justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-600">Nuestra iglesia</p><h2 className="mt-2 font-serif text-3xl font-black text-slate-950 dark:text-white">Proyectos publicados</h2></div><a href="#missions_hero" className="text-xs font-extrabold text-sky-800 dark:text-sky-200">Ver planeta</a></div>
            {loading ? <p role="status">Cargando proyectos…</p> : missionsError ? <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-800">{missionsError}</div> : missions.length ? <div className="grid gap-5 sm:grid-cols-2">{missions.map(mission => <MissionCard key={mission.id} mission={mission} />)}</div> : <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/60 p-10 text-center dark:border-white/15 dark:bg-slate-900/50"><RefreshCw className="mx-auto text-slate-300" /><h3 className="mt-4 font-serif text-xl font-black text-slate-900 dark:text-white">Aún no hay proyectos publicados</h3><p className="mt-2 text-sm text-slate-500">Mientras tanto, explora los países para orar en el planeta.</p></div>}
          </div>
        </section>

        <section id="missions_gallery_2026" className="relative mx-auto mt-20 max-w-7xl px-4 md:px-8 scroll-mt-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 -top-10 -z-10 h-80 bg-[radial-gradient(circle_at_18%_25%,rgba(30,58,138,0.12),transparent_42%),radial-gradient(circle_at_82%_15%,rgba(199,157,63,0.14),transparent_40%)] blur-2xl"
          />
          <div className="rounded-[2.25rem] border border-white/70 bg-white/75 p-6 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.4)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 sm:p-8 md:p-10">
            <div className="flex flex-col gap-6 border-b border-slate-200/80 pb-6 dark:border-white/10 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#C79D3F]/35 bg-[#C79D3F]/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#9A7420] dark:text-[#C79D3F]">
                  <Camera className="size-3.5" aria-hidden="true" />
                  Archivo fotográfico 2026
                </span>
                <h2 className="mt-3 font-serif text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  En el Campo Misionero 2026 (Bucay y Evangelismo)
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  Testimonio visual de jornadas de servicio comunitario en Bucay y la celebración del departamento de Evangelismo y Misiones.
                </p>
              </div>

              <div
                role="group"
                aria-label="Filtrar fotografías del campo misionero 2026"
                className="flex flex-wrap gap-2"
              >
                {missionPhotoCategories.map((cat) => {
                  const isActive = photoFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setPhotoFilter(cat.id);
                        setLightboxIndex(null);
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:focus-visible:ring-[#C79D3F] dark:focus-visible:ring-offset-slate-900 ${
                        isActive
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-md shadow-[#1E3A8A]/20 dark:border-[#C79D3F] dark:bg-[#C79D3F] dark:text-slate-950'
                          : 'border-slate-200 bg-white/80 text-slate-700 hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-[#C79D3F]/50 dark:hover:text-[#C79D3F]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                            : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
              {visibleMissionPhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group relative block w-full break-inside-avoid overflow-hidden rounded-3xl border border-white/70 bg-slate-950 text-left shadow-sm transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C79D3F] dark:border-white/10 motion-reduce:transition-none"
                >
                  <img
                    src={photo.url}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute left-3.5 top-3.5 rounded-full border border-white/20 bg-[#1E3A8A]/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                    {photo.category}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C79D3F]">
                      {photo.dateLabel}
                    </span>
                    <p className="mt-1 line-clamp-2 font-serif text-sm font-bold leading-snug text-white drop-shadow">
                      {photo.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="missions_guide" className="mx-auto mt-16 max-w-7xl px-4 md:px-8 scroll-mt-28">
          <div className="rounded-[2rem] border border-slate-200 bg-white/70 p-6 text-sm leading-relaxed text-slate-600 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300">
            <div className="flex items-start gap-3"><BookOpen className="mt-0.5 shrink-0 text-amber-600" size={19} /><div><p className="font-bold text-slate-900 dark:text-white">Cómo interpretar estos datos</p><p className="mt-1">Las poblaciones, porcentajes y escalas son estimaciones para oración, enseñanza e investigación. No deben usarse como localización operativa ni sustituir la verificación con líderes locales.</p><p className="mt-3 text-xs">Datos proporcionados por <a href="https://joshuaproject.net" target="_blank" rel="noreferrer" className="font-extrabold text-amber-700 underline">Joshua Project</a>. Ubicaciones de países según Natural Earth. Los puntos de oración no indican proyectos de la iglesia.</p></div></div>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {activeLightboxPhoto && lightboxIndex !== null && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md md:p-8"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeLightbox();
            }}
          >
            <motion.div
              ref={lightboxDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="missions-lightbox-title"
              tabIndex={-1}
              initial={prefersReducedMotion ? false : { scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { scale: 0.96, y: 12 }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}
              className="relative flex max-h-[90dvh] w-full max-w-5xl flex-col justify-between overflow-hidden rounded-[2rem] border border-white/20 bg-[#0b1736]/90 p-4 text-white shadow-2xl backdrop-blur-xl focus:outline-none sm:p-6 md:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#C79D3F]">
                    {activeLightboxPhoto.category} · {activeLightboxPhoto.dateLabel}
                  </span>
                  <h3 id="missions-lightbox-title" className="mt-1 font-serif text-lg font-bold text-white sm:text-2xl">
                    {activeLightboxPhoto.title}
                  </h3>
                </div>
                <button
                  ref={lightboxCloseBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Cerrar galería"
                  className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center py-4 sm:py-6">
                {visibleMissionPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={showPrevPhoto}
                    aria-label="Foto anterior"
                    className="absolute left-0 z-20 grid size-11 place-items-center rounded-xl border border-white/20 bg-slate-950/75 text-white shadow-lg transition hover:bg-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] sm:left-2"
                  >
                    <ChevronLeft size={20} />
                  </button>
                )}

                <figure className="flex max-h-[60dvh] w-full flex-col items-center justify-center px-12">
                  <img
                    src={activeLightboxPhoto.url}
                    alt={activeLightboxPhoto.alt}
                    className="max-h-[50dvh] max-w-full rounded-2xl border border-white/10 object-contain shadow-xl"
                  />
                  <figcaption className="mt-4 max-w-2xl rounded-2xl border border-white/15 bg-black/45 px-5 py-2.5 text-center text-xs font-medium leading-relaxed text-slate-100 backdrop-blur-md sm:text-sm">
                    {activeLightboxPhoto.caption}
                  </figcaption>
                </figure>

                {visibleMissionPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={showNextPhoto}
                    aria-label="Foto siguiente"
                    className="absolute right-0 z-20 grid size-11 place-items-center rounded-xl border border-white/20 bg-slate-950/75 text-white shadow-lg transition hover:bg-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] sm:right-2"
                  >
                    <ChevronRight size={20} />
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {visibleMissionPhotos.map((thumb, idx) => {
                    const isCurrent = idx === lightboxIndex;
                    return (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        aria-label={`Ver ${thumb.title}`}
                        aria-current={isCurrent ? 'true' : undefined}
                        className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] ${
                          isCurrent
                            ? 'border-[#C79D3F] ring-2 ring-[#C79D3F]/40'
                            : 'border-white/15 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={thumb.url}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
                <span
                  aria-live="polite"
                  className="shrink-0 self-end rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] font-bold tracking-widest text-white sm:self-auto"
                >
                  {lightboxIndex + 1} / {visibleMissionPhotos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
