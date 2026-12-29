import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import EventCover from '../../features/events/components/EventCover';
import './planVisit.css';
import { Helmet } from 'react-helmet-async';
import {
  Accessibility,
  ArrowRight,
  Baby,
  Car,
  Check,
  ChevronDown,
  Clock3,
  ExternalLink,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Send,
  Shirt,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { fireConfetti } from '../../components/ui/magicui/confetti';
import { CHURCH_LOCATION } from '../../components/map/churchLocation';
import type { Event as DbEvent, Schedule } from '../../types';
import { formatEventDateRange, formatEventTime } from '../../features/events/utils/eventPresentation';
import { getPhotosByCategory, type ChurchPhoto2026 } from '../../data/churchPhotos2026';
import { toast } from 'sonner';
import { ecuadorDateKey } from '../../utils/dateInEcuador';

type VisitForm = {
  fullName: string;
  phone: string;
  email: string;
  visitDate: string;
  needs: string[];
  notes: string;
};

const INITIAL_FORM: VisitForm = {
  fullName: '',
  phone: '',
  email: '',
  visitDate: '',
  needs: [],
  notes: '',
};

const VISIT_PAGE_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Visita Iglesia Jerusalén en Milagro | Iglesia Cuadrangular',
  url: 'https://www.iecejerusalen.com/visita',
  primaryImageOfPage:
    'https://www.iecejerusalen.com/images/cuadrangular/fachada-iglesia-jerusalen-milagro.webp',
});

const NEEDS = [
  { id: 'children', label: 'Voy con niños', icon: Baby },
  { id: 'accessibility', label: 'Necesito accesibilidad', icon: Accessibility },
  { id: 'parking', label: 'Necesito parqueo', icon: Car },
  { id: 'questions', label: 'Tengo preguntas', icon: MessageCircle },
] as const;

const FAQS = [
  ['¿Qué debo llevar?', 'Solo ven como eres. Si vienes con niños, nuestro equipo te orientará al llegar.'],
  [
    '¿Cómo debo vestirme?',
    'No tenemos un código de vestimenta. Encontrarás personas vestidas de distintas maneras.',
  ],
  [
    '¿Puedo ir sin registrarme?',
    'Claro. El registro es opcional y nos ayuda a prepararnos para recibirte mejor.',
  ],
  ['¿Dónde está la iglesia?', CHURCH_LOCATION.address],
] as const;

const VISIT_STEPS: ReadonlyArray<{ number: string; title: string; description: string; icon: LucideIcon }> = [
  {
    number: '01',
    title: 'Consulta',
    description: 'Mira horarios y encuentra el momento que mejor te funcione.',
    icon: Clock3,
  },
  {
    number: '02',
    title: 'Prepárate',
    description: 'Cuéntanos si vienes con niños o necesitas alguna ayuda.',
    icon: Baby,
  },
  {
    number: '03',
    title: 'Conecta',
    description: 'Al llegar, nuestro equipo te ayudará a ubicarte sin presión.',
    icon: HeartHandshake,
  },
];

const VISIT_LIFE_SLUGS = [
  'aniversario',
  'confraternidad-familiar',
  'noche-alabanza',
  'escuela-biblica-vacacional',
] as const;

function pickVisitLandscapePhoto(slug: string): ChurchPhoto2026 | null {
  const photos = getPhotosByCategory(slug);
  if (photos.length === 0) return null;
  return photos.find((photo) => photo.width > photo.height) ?? photos[0];
}

const VISIT_LIFE_PHOTOS: ChurchPhoto2026[] = VISIT_LIFE_SLUGS.map(pickVisitLandscapePhoto).filter(
  (photo): photo is ChurchPhoto2026 => photo !== null,
);

function useVisitData() {
  const schedules = useQuery({
    queryKey: ['homeSchedules'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('schedules')
        .select('id, day, title, time_range, description, order_index, created_at')
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data ? (data as Schedule[]) : [];
    },
    staleTime: 5 * 60 * 1000,
  });
  const events = useQuery({
    queryKey: ['publicVisitEvents'],
    queryFn: async () => {
      const today = ecuadorDateKey();
      const { data, error } = await supabase
        .from('events')
        .select(
          'id, title, description, start_date, end_date, start_time, end_time, is_recurring, recurrence_type, recurrence_days, cover_image_url, emoji, ministry_id, leaders_in_charge, is_public, space_id, created_at, ministries(name, slug, theme_color)',
        )
        .eq('is_public', true)
        .or(`start_date.gte.${today},and(start_date.lt.${today},end_date.gte.${today})`)
        .order('start_date', { ascending: true })
        .limit(3);
      if (error) throw error;
      return (data ?? []).map((event) => ({
        ...event,
        ministries: Array.isArray(event.ministries) ? (event.ministries[0] ?? null) : event.ministries,
      })) as DbEvent[];
    },
    staleTime: 5 * 60 * 1000,
  });
  return { schedules, events };
}

export default function PlanYourVisit() {
  const { schedules, events } = useVisitData();
  const [form, setForm] = useState<VisitForm>(INITIAL_FORM);
  const [formStep, setFormStep] = useState<1 | 2>(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedDay, setSelectedDay] = useState('Todos');
  const reducedMotion = useReducedMotion();

  const groupedSchedules = useMemo(() => {
    const groups = new Map<string, Schedule[]>();
    (schedules.data ?? []).forEach((schedule) => {
      const current = groups.get(schedule.day) ?? [];
      current.push(schedule);
      groups.set(schedule.day, current);
    });
    return [...groups.entries()];
  }, [schedules.data]);

  const toggleNeed = (id: string) => {
    setForm((current) => ({
      ...current,
      needs: current.needs.includes(id)
        ? current.needs.filter((need) => need !== id)
        : [...current.needs, id],
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.email.trim()) {
      toast.error('Completa tu nombre, teléfono y correo para continuar.');
      setFormStep(1);
      return;
    }
    if (
      form.fullName.trim().length > 80 ||
      form.phone.trim().length > 40 ||
      form.email.trim().length > 160 ||
      form.notes.trim().length > 1500
    ) {
      toast.error('Revisa los límites: nombre 80, teléfono 40, correo 160 y notas 1500 caracteres.');
      return;
    }
    setSubmitting(true);
    try {
      const { data: limitData, error: limitError } = await supabase.functions.invoke('rate-limiter', {
        body: { endpoint: 'visita' },
      });
      if (limitError) {
        console.error('No se pudo verificar el límite del formulario de visita:', limitError);
        toast.error('No pudimos verificar el envío en este momento. Intenta nuevamente más tarde.');
        return;
      }
      if (!limitData?.success) {
        toast.error('Has enviado varios avisos recientemente. Intenta nuevamente en 15 minutos.');
        return;
      }
      const needsLabel = form.needs.length > 0 ? form.needs.join(', ') : 'Sin necesidad específica';
      const { error } = await supabase.from('contact_messages').insert([
        {
          name: form.fullName.trim(),
          email: form.email.trim(),
          subject: 'Planifica tu visita',
          message: `Teléfono / WhatsApp: ${form.phone.trim()}\nFecha prevista: ${form.visitDate || 'Por confirmar'}\nNecesidades: ${needsLabel}\nNotas: ${form.notes.trim() || 'Ninguna'}`,
          status: 'unread',
        },
      ]);
      if (error) throw error;
      fireConfetti();
      setSubmitted(true);
      toast.success('Tu visita quedó registrada. ¡Te esperamos!');
    } catch (error) {
      console.error('Error registrando el aviso de visita:', error);
      toast.error('No pudimos registrar tu visita. Intenta nuevamente más tarde.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{VISIT_PAGE_SCHEMA}</script>
      </Helmet>
      <main className="visit-page">
        <section className="visit-hero relative isolate overflow-hidden">
          <div className="visit-hero-glow absolute inset-0" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:gap-16">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <span className="visit-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[10px] font-black uppercase tracking-[.2em]">
                <Sparkles size={14} /> Tu primera visita
              </span>
              <h1 className="visit-title mt-6 max-w-2xl text-5xl font-black leading-[.98] tracking-tight sm:text-7xl">
                Ven como eres.
                <br />
                <span className="visit-accent">Siéntete en casa.</span>
              </h1>
              <p className="visit-muted mt-6 max-w-xl text-base leading-7 sm:text-lg">
                Queremos que sepas qué esperar antes de cruzar la puerta. Encuentra horarios, ubicación y una
                forma sencilla de avisarnos que vienes.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#planifica"
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3.5 text-sm font-black text-slate-950 shadow-xl shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                >
                  Quiero visitar <ArrowRight size={17} />
                </a>
                <a
                  href={CHURCH_LOCATION.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="visit-secondary inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold transition"
                >
                  <MapPin size={17} /> Cómo llegar <ExternalLink size={13} />
                </a>
              </div>
              <div className="visit-muted mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-2">
                  <HeartHandshake size={16} className="text-amber-300" /> Ambiente familiar
                </span>
                <span className="inline-flex items-center gap-2">
                  <UsersRound size={16} className="text-amber-300" /> Para todas las edades
                </span>
              </div>
            </motion.div>
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="relative"
            >
              <div className="absolute -inset-4 rounded-[2.5rem] bg-amber-300/10 blur-2xl" />
              <div className="visit-photo relative overflow-hidden rounded-[2rem] p-2">
                <img
                  src="/images/cuadrangular/fachada-iglesia-jerusalen-milagro.webp"
                srcSet="/images/cuadrangular/fachada-iglesia-jerusalen-milagro-480.webp 480w, /images/cuadrangular/fachada-iglesia-jerusalen-milagro-800.webp 800w, /images/cuadrangular/fachada-iglesia-jerusalen-milagro-1200.webp 1200w, /images/cuadrangular/fachada-iglesia-jerusalen-milagro.webp 1800w"
                sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1279px) 50vw, 600px"
                  alt="Fachada de la Iglesia del Evangelio Cuadrangular Jerusalén en Milagro, Guayas"
                  width="1800"
                  height="1200"
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[3/2] w-full rounded-[1.5rem] object-cover"
                />
                <div className="visit-address absolute inset-x-5 bottom-5 rounded-2xl p-4">
                  <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-300">
                    Estamos en Milagro
                  </p>
                  <p className="mt-1 text-sm font-semibold">{CHURCH_LOCATION.address}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="visit-steps mx-auto grid max-w-7xl gap-4 px-5 py-8 sm:px-8 sm:py-12 md:grid-cols-3">
          {VISIT_STEPS.map(({ number, title, description, icon: Icon }) => (
            <div key={number} className="visit-glass visit-step flex items-start gap-4 rounded-3xl p-5">
              <span className="visit-step-number text-2xl font-black">{number}</span>
              <div>
                <h2 className="font-serif text-xl font-bold">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
              </div>
              <Icon className="ml-auto hidden text-amber-500/70 sm:block" size={22} />
            </div>
          ))}
        </section>

        <section
          aria-labelledby="visit-auditorium-title"
          className="visit-auditorium px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="text-xs font-black uppercase tracking-[.2em] text-amber-600 dark:text-amber-400">
                Nuestra casa en Milagro
              </p>
              <h2
                id="visit-auditorium-title"
                className="mt-3 max-w-lg font-serif text-3xl font-black leading-tight sm:text-4xl"
              >
                Conoce el auditorio de Iglesia Jerusalén.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 dark:text-slate-300">
                Este es el espacio donde nos reunimos para adorar, escuchar la Palabra y compartir como
                comunidad en Milagro, Guayas.
              </p>
            </div>
            <figure className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-slate-950">
              <img
                src="/images/cuadrangular/interior-auditorio-iglesia-jerusalen-milagro.webp"
                srcSet="/images/cuadrangular/interior-auditorio-iglesia-jerusalen-milagro-480.webp 480w, /images/cuadrangular/interior-auditorio-iglesia-jerusalen-milagro-800.webp 800w, /images/cuadrangular/interior-auditorio-iglesia-jerusalen-milagro-1200.webp 1200w, /images/cuadrangular/interior-auditorio-iglesia-jerusalen-milagro.webp 1280w"
                sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1279px) 50vw, 600px"
                alt="Interior del auditorio de Iglesia Jerusalén en Milagro, con filas de asientos frente a la plataforma del templo"
                width="1280"
                height="720"
                loading="lazy"
                decoding="async"
                className="aspect-video w-full rounded-[1.25rem] object-cover"
              />
              <figcaption className="px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                Auditorio de la Iglesia del Evangelio Cuadrangular Jerusalén, en Milagro.
              </figcaption>
            </figure>
          </div>
        </section>

        {VISIT_LIFE_PHOTOS.length > 0 && (
          <section
            aria-labelledby="visit-church-life-title"
            className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20"
          >
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9D660E] dark:text-[#C79D3F]">
                  Vida en comunidad · 2026
                </p>
                <h2
                  id="visit-church-life-title"
                  className="mt-2 font-serif text-3xl font-black tracking-tight text-[#1E3A8A] dark:text-white sm:text-4xl"
                >
                  Así se vive nuestra iglesia
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  Encuentros reales de adoración, compañerismo familiar y enseñanza para todas las edades
                  durante este año.
                </p>
              </div>
              <Link
                to="/galeria-2026"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-[#1E3A8A]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#1E3A8A] transition hover:border-[#C79D3F] hover:bg-[#1E3A8A] hover:text-white dark:border-[#C79D3F]/30 dark:bg-slate-900 dark:text-[#EECF92] dark:hover:border-[#C79D3F] dark:hover:bg-[#C79D3F] dark:hover:text-slate-950 sm:self-auto"
              >
                Explorar Galería 2026 <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {VISIT_LIFE_PHOTOS.map((photo) => (
                <figure key={photo.id} className="group">
                  <Link
                    to={`/galeria-2026?categoria=${encodeURIComponent(photo.categorySlug)}`}
                    className="block aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-900"
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_25%] transition-transform duration-500 motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </Link>
                  <figcaption className="mt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9D660E] dark:text-[#C79D3F]">
                      {photo.category}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {photo.caption}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section
          id="horarios"
          aria-labelledby="visit-schedules-title"
          className="visit-schedules scroll-mt-24"
        >
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:py-20">
            <div>
              <p className="text-xs font-black uppercase tracking-[.2em] text-amber-600 dark:text-amber-400">
                Plan simple, llegada tranquila
              </p>
              <h2
                id="visit-schedules-title"
                className="mt-3 max-w-md font-serif text-4xl font-black leading-tight sm:text-5xl"
              >
                Elige el momento para encontrarnos.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-600 dark:text-slate-400">
                Estos horarios se actualizan desde la agenda pública de la iglesia.
              </p>
              <a
                href="/eventos"
                className="mt-6 inline-flex items-center gap-2 text-sm font-black text-blue-800 underline decoration-amber-400 decoration-2 underline-offset-4 dark:text-blue-200"
              >
                Ver agenda completa <ArrowRight size={15} />
              </a>
            </div>
            <div className="min-w-0">
              <div className="visit-day-filters" role="group" aria-label="Filtrar horarios por día">
                {['Todos', ...groupedSchedules.map(([day]) => day)].map((day) => (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selectedDay === day}
                    onClick={() => setSelectedDay(day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {schedules.isLoading && (
                  <p role="status" className="text-sm text-slate-500">
                    Cargando horarios…
                  </p>
                )}
                {schedules.isError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                  >
                    No pudimos cargar los horarios. Intenta nuevamente más tarde o consulta{' '}
                    <a className="font-bold underline" href="/agenda">
                      la agenda
                    </a>
                    .
                  </div>
                )}
                {!schedules.isLoading && !schedules.isError && groupedSchedules.length === 0 && (
                  <p className="text-sm text-slate-500">
                    Aún no hay horarios publicados. Consulta la agenda para ver próximas actividades.
                  </p>
                )}
                {groupedSchedules
                  .filter(([day]) => selectedDay === 'Todos' || day === selectedDay)
                  .map(([day, daySchedules]) => (
                    <div key={day} className="visit-glass visit-schedule-card rounded-2xl p-5">
                      <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-600 dark:text-amber-400">
                        {day}
                      </p>
                      <div className="mt-3 space-y-3">
                        {daySchedules.map((schedule) => (
                          <div key={schedule.id}>
                            <p className="text-sm font-bold">{schedule.title}</p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                              <Clock3 size={13} /> {schedule.time_range}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[.2em] text-amber-600 dark:text-amber-400">
                También puede interesarte
              </p>
              <h2 className="mt-2 font-serif text-3xl font-black sm:text-4xl">Lo que está pasando</h2>
            </div>
            <a
              href="/eventos"
              className="inline-flex items-center gap-2 text-sm font-black text-blue-800 dark:text-blue-200"
            >
              Ver todos <ArrowRight size={15} />
            </a>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {events.isLoading && (
              <p role="status" className="text-sm text-slate-500">
                Cargando actividades…
              </p>
            )}
            {events.isError && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
              >
                No pudimos cargar las actividades. Puedes consultar{' '}
                <a className="font-bold underline" href="/eventos">
                  la agenda completa
                </a>
                .
              </div>
            )}
            {!events.isLoading && !events.isError && (events.data ?? []).length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-white/15">
                No hay actividades próximas publicadas todavía. Revisa la agenda más adelante.
              </div>
            )}
            {(events.data ?? []).map((event) => (
              <a
                key={event.id}
                href={`/eventos?event=${event.id}`}
                className="visit-glass visit-event group overflow-hidden rounded-3xl"
              >
                <EventCover
                  url={event.cover_image_url}
                  className="visit-event-image"
                  loading="lazy"
                  decoding="async"
                />
                <div className="p-5">
                  <h3 className="mt-4 font-serif text-xl font-bold group-hover:text-blue-800 dark:group-hover:text-amber-300">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {formatEventDateRange(event.start_date, event.end_date)} ·{' '}
                    {formatEventTime(event.start_time, event.end_time)}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section id="planifica" className="visit-planner scroll-mt-24 px-5 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-start">
            <div>
              <p className="text-xs font-black uppercase tracking-[.2em] text-amber-300">Un paso opcional</p>
              <h2 className="mt-3 max-w-lg font-serif text-4xl font-black leading-tight sm:text-5xl">
                Avísanos que vienes y te recibiremos mejor.
              </h2>
              <p className="visit-muted mt-5 max-w-md text-sm leading-7">
                Solo pedimos lo necesario para que tu llegada sea más cómoda. Nunca necesitas registrarte para
                entrar.
              </p>
              <div className="visit-muted mt-8 space-y-3 text-sm">
                <p className="flex items-center gap-3">
                  <MapPin size={17} className="text-amber-300" /> {CHURCH_LOCATION.address}
                </p>
                <p className="flex items-center gap-3">
                  <Shirt size={17} className="text-amber-300" /> Ven como eres, sin código de vestimenta
                </p>
              </div>
            </div>
            <div className="visit-glass visit-form rounded-[2rem] p-5 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Check size={32} />
                  </div>
                  <h3 className="mt-5 font-serif text-3xl font-black">¡Te esperamos!</h3>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
                    Recibimos tu aviso. Si necesitas cambiar algo, puedes escribirnos nuevamente.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm(INITIAL_FORM);
                      setFormStep(1);
                    }}
                    className="mt-6 text-sm font-bold text-blue-800 underline underline-offset-4 dark:text-blue-200"
                  >
                    Registrar otra visita
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" aria-label="Planificar visita">
                  <div
                    className="visit-progress"
                    role="progressbar"
                    aria-label="Progreso del formulario"
                    aria-valuemin={0}
                    aria-valuemax={2}
                    aria-valuenow={formStep}
                  >
                    <span style={{ width: formStep === 1 ? '50%' : '100%' }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-600 dark:text-amber-400">
                        Paso {formStep} de 2
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-black">
                        {formStep === 1 ? 'Cuéntanos de ti' : 'Hagamos tu llegada fácil'}
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      {formStep === 1 ? 'Lo esencial' : 'Opcional'}
                    </span>
                  </div>
                  {formStep === 1 ? (
                    <>
                      <div>
                        <label htmlFor="visit-name" className="mb-1.5 block text-xs font-bold">
                          Nombre completo *
                        </label>
                        <input
                          id="visit-name"
                          required
                          maxLength={80}
                          value={form.fullName}
                          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                          autoComplete="name"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-white/5"
                          placeholder="¿Cómo te llamamos?"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="visit-phone" className="mb-1.5 block text-xs font-bold">
                            Teléfono / WhatsApp *
                          </label>
                          <input
                            id="visit-phone"
                            required
                            maxLength={40}
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            autoComplete="tel"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-white/5"
                            placeholder="Tu número"
                          />
                        </div>
                        <div>
                          <label htmlFor="visit-email" className="mb-1.5 block text-xs font-bold">
                            Correo *
                          </label>
                          <input
                            id="visit-email"
                            required
                            maxLength={160}
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            autoComplete="email"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-white/5"
                            placeholder="tu@correo.com"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(event) => {
                          if (event.currentTarget.form?.reportValidity()) setFormStep(2);
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-3.5 text-sm font-black text-white transition hover:bg-blue-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
                      >
                        Continuar <ArrowRight size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="mb-2 block text-xs font-bold">¿Cómo podemos prepararnos?</label>
                        <div className="grid grid-cols-2 gap-2">
                          {NEEDS.map(({ id, label, icon: Icon }) => {
                            const selected = form.needs.includes(id);
                            return (
                              <button
                                type="button"
                                key={id}
                                onClick={() => toggleNeed(id)}
                                aria-pressed={selected}
                                className={`flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${selected ? 'border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'}`}
                              >
                                <Icon size={16} /> {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="visit-date" className="mb-1.5 block text-xs font-bold">
                            Fecha prevista
                          </label>
                          <input
                            id="visit-date"
                            type="date"
                            value={form.visitDate}
                            onChange={(e) => setForm({ ...form, visitDate: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-amber-500 dark:border-white/10 dark:bg-white/5"
                          />
                        </div>
                        <div>
                          <label htmlFor="visit-notes" className="mb-1.5 block text-xs font-bold">
                            Nota breve
                          </label>
                          <input
                            id="visit-notes"
                            maxLength={1500}
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-amber-500 dark:border-white/10 dark:bg-white/5"
                            placeholder="¿Alguna pregunta?"
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setFormStep(1)}
                          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold dark:border-white/10"
                        >
                          Atrás
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-black text-slate-950 transition hover:bg-amber-400 disabled:cursor-wait disabled:opacity-60"
                        >
                          {submitting ? 'Enviando…' : 'Avisar que voy'} <Send size={16} />
                        </button>
                      </div>
                    </>
                  )}
                  <p className="text-center text-[11px] leading-5 text-slate-500">
                    Al enviar, tu información llega al equipo de bienvenida de la iglesia y se usa para
                    preparar tu visita. Puedes venir sin registrarte. Consulta el{' '}
                    <a href="/privacidad" className="font-bold underline">
                      aviso de privacidad
                    </a>
                    .
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="text-center">
            <p className="text-xs font-black uppercase tracking-[.2em] text-amber-600 dark:text-amber-400">
              Preguntas rápidas
            </p>
            <h2 className="mt-2 font-serif text-3xl font-black sm:text-4xl">Antes de venir</h2>
          </div>
          <div className="visit-glass mt-8 divide-y divide-slate-200 rounded-3xl px-5 dark:divide-white/10">
            {FAQS.map(([question, answer], index) => (
              <div key={question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  aria-expanded={openFaq === index}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left font-bold"
                >
                  <span>{question}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-amber-600 transition-transform ${openFaq === index ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === index && (
                    <motion.div
                      initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reducedMotion ? {} : { height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.24 }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-5 text-sm leading-7 text-slate-600 dark:text-slate-400">
                        {answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
