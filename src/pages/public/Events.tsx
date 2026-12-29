import {MiniMonth} from '../../features/events/components/MiniMonth';
import {eventInfo,matchesEvent} from '../../features/events/utils/eventInfo';
import {ecuadorDateKey} from '../../utils/dateInEcuador';
import {parseLocalDate} from '../../features/events/utils/eventPresentation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  Camera,
  ChevronLeft,
  ChevronRight,
  FileDown,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { supabase } from '../../config/supabase';
import { Link, useSearchParams } from 'react-router-dom';
import type { Event as DbEvent } from '../../types';
import {
  CHURCH_PHOTOS_2026,
  EVENT_PHOTO_GROUPS,
  TOTAL_PHOTOS_2026,
  getPhotosByEventGroup,
  type ChurchPhoto2026,
  type EventPhotoGroup,
} from '../../data/churchPhotos2026';
import { AnimeFadeUp } from '../../components/animations/AnimeWrappers';
import { AnimatedList } from '../../components/ui/magicui/animated-list';
import CalendarPdfDialog from '../../components/common/CalendarPdfDialog';
import PublicEventCard from '../../features/events/components/PublicEventCard';
import EventDetailsDialog from '../../features/events/components/EventDetailsDialog';
import CalendarEventBadge from '../../features/events/components/CalendarEventBadge';
import {
  compareEventsChronologically,
  eventOccursOnDate,
  formatEventDayBadge,
  getEventStatus,
  getLocalDateKey,
} from '../../features/events/utils/eventPresentation';
import { exportEventsPdf } from '../../utils/calendarPdfExport';

type PublicView = 'calendar' | 'agenda';
type StatusFilter = 'all' | 'upcoming' | 'past';

const WEEKDAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

function getCalendarDays(date: Date): Date[] {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function getMonthTitle(date: Date): string {
  return new Intl.DateTimeFormat('es-EC', { month: 'long', year: 'numeric' }).format(date);
}

const Events = () => {
  const [events, setEvents] = useState<DbEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(()=>parseLocalDate(ecuadorDateKey()));
  const [tag,setTag]=useState('');
  const [dayKey,setDayKey]=useState('');
  const tags=useMemo(()=>[...new Set(events.flatMap(e=>eventInfo(e).tags))].sort((a,b)=>a.localeCompare(b,'es')),[events]);
  const [view, setView] = useState<PublicView>('calendar');
  const [selectedEvent, setSelectedEvent] = useState<DbEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMinistry, setSelectedMinistry] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showPdfDialog, setShowPdfDialog] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [photoGroup, setPhotoGroup] = useState<EventPhotoGroup>('all');
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number | null>(null);
  const lightboxDialogRef = useRef<HTMLDivElement>(null);
  const lightboxCloseBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*, ministries(name, slug, theme_color)')
        .eq('is_public', true)
        .order('start_date', { ascending: true })
        .order('start_time', { ascending: true, nullsFirst: false });

      if (error) throw error;
      setEvents(data || []);
    } catch (error: unknown) {
      console.error('Error fetching public events:', error);
      setLoadError('No pudimos cargar el calendario. Intenta nuevamente en unos momentos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchEvents();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchEvents]);

  useEffect(() => {
    const eventId = searchParams.get('event');
    if (!eventId || loading || selectedEvent) return;

    const eventFromLink = events.find((event) => event.id === eventId);
    if (!eventFromLink) return;

    const timeoutId = window.setTimeout(() => {
      setCurrentDate(parseLocalDate(eventFromLink.start_date));setSelectedEvent(eventFromLink);
      setSearchParams({}, { replace: true });
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [events, loading, searchParams, selectedEvent, setSearchParams]);

  const ministries = useMemo(() => {
    const ministryMap = new Map<string, string>();
    events.forEach((event) => {
      if (event.ministry_id && event.ministries?.name) {
        ministryMap.set(event.ministry_id, event.ministries.name);
      }
    });
    return Array.from(ministryMap, ([id, name]) => ({ id, name })).sort((first, second) => first.name.localeCompare(second.name));
  }, [events]);

  const filteredEvents = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase('es');
    return events
      .filter((event) => {
        if (selectedMinistry !== 'all' && event.ministry_id !== selectedMinistry) return false;

        const status = getEventStatus(event);
        if (statusFilter === 'upcoming' && status === 'past') return false;
        if (statusFilter === 'past' && status !== 'past') return false;

        if(tag&&!eventInfo(event).tags.includes(tag))return false;
        return matchesEvent(event,normalizedQuery);
      })
      .sort(compareEventsChronologically);
  }, [events, searchQuery, selectedMinistry, statusFilter,tag]);

  const upcomingEvents = useMemo(
    () => events.filter((event) => getEventStatus(event) !== 'past').sort(compareEventsChronologically),
    [events],
  );
  const featuredEvent = upcomingEvents[0] || null;
  const calendarDays = useMemo(() => getCalendarDays(currentDate), [currentDate]);
  const currentMonthEvents = filteredEvents.filter((event) => {
    const monthStart = getLocalDateKey(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
    const monthEnd = getLocalDateKey(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0));
    return event.end_date >= monthStart && event.start_date <= monthEnd;
  });

  const changeMonth = (offset: number) => {
    setDayKey('');setCurrentDate((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  const resetFilters = () => {
    setTag('');setDayKey('');setSearchQuery('');
    setSelectedMinistry('all');
    setStatusFilter('all');
  };

  const handleExportPdf = (orientation: 'portrait' | 'landscape', viewMode: 'cards' | 'table' = 'cards') => {
    exportEventsPdf(filteredEvents, {
      viewMode,
      orientation,
      filterLabel: `${getMonthTitle(currentDate)} · ${filteredEvents.length} actividades`,
    });
  };

  const groupPhotos: ChurchPhoto2026[] = useMemo(
    () => getPhotosByEventGroup(photoGroup),
    [photoGroup],
  );
  const initialPhotoLimit = 16;
  const isLimitedAllView = photoGroup === 'all' && !showAllPhotos && groupPhotos.length > initialPhotoLimit;
  const visiblePhotos: ChurchPhoto2026[] = useMemo(
    () => (isLimitedAllView ? groupPhotos.slice(0, initialPhotoLimit) : groupPhotos),
    [groupPhotos, isLimitedAllView],
  );
  const activeLightboxPhoto: ChurchPhoto2026 | null =
    lightboxPhotoIndex !== null ? groupPhotos[lightboxPhotoIndex] ?? null : null;

  const handleCloseLightbox = useCallback(() => {
    setLightboxPhotoIndex(null);
  }, []);

  const handlePrevLightbox = useCallback(() => {
    if (groupPhotos.length <= 1) return;
    setLightboxPhotoIndex((current) =>
      current === null ? null : (current === 0 ? groupPhotos.length - 1 : current - 1),
    );
  }, [groupPhotos.length]);

  const handleNextLightbox = useCallback(() => {
    if (groupPhotos.length <= 1) return;
    setLightboxPhotoIndex((current) =>
      current === null ? null : (current + 1) % groupPhotos.length,
    );
  }, [groupPhotos.length]);

  useEffect(() => {
    if (loading || window.location.hash !== '#memoria-fotografica-2026') return;
    const target = document.getElementById('memoria-fotografica-2026');
    if (!target) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }, [loading]);

  useEffect(() => {
    if (lightboxPhotoIndex === null) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frameId = window.requestAnimationFrame(() => lightboxCloseBtnRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevLightbox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNextLightbox();
      } else if (event.key === 'Tab' && lightboxDialogRef.current) {
        const focusable = Array.from(
          lightboxDialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => element.getClientRects().length > 0);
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
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.requestAnimationFrame(() => previousFocusRef.current?.focus());
    };
  }, [lightboxPhotoIndex, handleCloseLightbox, handlePrevLightbox, handleNextLightbox]);

  return (
    <main className="min-h-screen bg-slate-50 pb-24 pt-24 text-slate-950 dark:bg-slate-950 dark:text-white">
      <section id="events_hero" className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-white/5 dark:bg-slate-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(79,70,229,0.15),transparent_32%),radial-gradient(circle_at_90%_0%,rgba(245,158,11,0.12),transparent_30%)]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-20">
          <AnimeFadeUp className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles size={13} /> Vida en comunidad
              </div>
              <h1 className="mt-5 font-serif text-4xl font-black tracking-tight text-slate-950 sm:text-6xl dark:text-white">
                Siempre hay un lugar para ti.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
                Descubre cultos, encuentros y actividades de Iglesia Jerusalén. Filtra la agenda, guarda la fecha y consulta cómo llegar.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
                <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300">{upcomingEvents.length}</p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-slate-400">Próximas</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
                <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300">{ministries.length}</p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-slate-400">Áreas</p>
              </div>
              <div className="col-span-2 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:col-span-1 dark:border-white/10 dark:bg-white/5">
                <p className="text-2xl font-black text-amber-500">{events.filter((event) => getEventStatus(event) === 'today').length}</p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-slate-400">Hoy</p>
              </div>
            </div>
          </AnimeFadeUp>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-5 py-10 sm:px-8 sm:py-14">
        {loading ? (
          <div className="grid animate-pulse gap-5 lg:grid-cols-3">
            <div className="h-80 rounded-[2rem] bg-slate-200 lg:col-span-2 dark:bg-slate-800" />
            <div className="h-80 rounded-[2rem] bg-slate-200 dark:bg-slate-800" />
          </div>
        ) : loadError ? (
          <section className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-center dark:border-red-500/20 dark:bg-red-500/10">
            <CalendarRange className="mx-auto text-red-500" size={34} />
            <h2 className="mt-4 text-lg font-black">El calendario no está disponible</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{loadError}</p>
            <button type="button" onClick={() => void fetchEvents()} className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-black text-white dark:bg-white dark:text-slate-950">
              Intentar de nuevo
            </button>
          </section>
        ) : (
          <>
            {featuredEvent && (
              <section id="events_upcoming" aria-labelledby="next-event-heading">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">No te lo pierdas</p>
                    <h2 id="next-event-heading" className="mt-1 font-serif text-3xl font-black">Próxima actividad</h2>
                  </div>
                </div>
                <PublicEventCard event={featuredEvent} featured onSelect={setSelectedEvent} />
              </section>
            )}

            <section id="events_calendar" aria-labelledby="events-calendar-heading" className="space-y-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">Explora y participa</p>
                  <h2 id="events-calendar-heading" className="mt-1 font-serif text-3xl font-black sm:text-4xl">Calendario de actividades</h2>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-slate-900">
                  <button type="button" onClick={() => setView('calendar')} aria-pressed={view === 'calendar'} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition ${view === 'calendar' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'}`}>
                    <LayoutGrid size={15} /> Calendario
                  </button>
                  <button type="button" onClick={() => setView('agenda')} aria-pressed={view === 'agenda'} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition ${view === 'agenda' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'}`}>
                    <List size={15} /> Agenda
                  </button>
                </div>
              </div>

              <div className="rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-5">
                <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
                  <label className="relative block">
                    <span className="sr-only">Buscar eventos</span>
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                    <input value={searchQuery} onChange={(event) => {setSearchQuery(event.target.value);setDayKey('');setView('agenda')}} placeholder="Buscar evento, lugar o ministerio" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-slate-950" />
                  </label>
                  <select value={selectedMinistry} onChange={(event) => {setSelectedMinistry(event.target.value);setDayKey('');setView('agenda')}} aria-label="Filtrar por ministerio" className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-slate-950">
                    <option value="all">Todos los ministerios</option>
                    {ministries.map((ministry) => <option key={ministry.id} value={ministry.id}>{ministry.name}</option>)}
                  </select>
                  <select value={statusFilter} onChange={(event) => {setStatusFilter(event.target.value as StatusFilter);setDayKey('');setView('agenda')}} aria-label="Filtrar por fecha" className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold outline-none focus:border-indigo-400 dark:border-white/10 dark:bg-slate-950">
                    <option value="all">Todas las fechas</option>
                    <option value="upcoming">Próximas</option>
                    <option value="past">Finalizadas</option>
                  </select>
                  <button type="button" onClick={() => setShowPdfDialog(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-black text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
                    <FileDown size={16} /> Exportar
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm">
              <select aria-label="Filtrar por etiqueta" className="min-h-11 max-w-full rounded-2xl border border-slate-400/40 bg-white px-4 dark:bg-slate-900" value={tag} onChange={e=>{setTag(e.target.value);setDayKey('');setView('agenda')}}><option value="">Todas las etiquetas</option>{tags.map(t=><option key={t}>{t}</option>)}</select>
              <span role="status">{filteredEvents.length} actividades</span>
              <button className="min-h-11 font-bold text-indigo-700 dark:text-cyan-200" onClick={resetFilters}>Limpiar filtros</button></div>
              {filteredEvents.length === 0 ? (
                <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-12 text-center dark:border-white/15 dark:bg-slate-900">
                  <CalendarDays className="mx-auto text-slate-300 dark:text-slate-600" size={42} />
                  <h3 className="mt-4 text-lg font-black">No encontramos actividades</h3>
                  <p className="mt-2 text-sm text-slate-500">Prueba con otra búsqueda o limpia los filtros.</p>
                  <button type="button" onClick={resetFilters} className="mt-5 text-sm font-black text-indigo-700 hover:underline dark:text-indigo-300">Limpiar filtros</button>
                </div>
              ) : view === 'agenda' ? (
                <AnimatedList className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredEvents.map((event) => <PublicEventCard key={event.id} event={event} onSelect={setSelectedEvent} />)}
                </AnimatedList>
              ) : (
                <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
                  <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => {setDayKey('');setCurrentDate(parseLocalDate(ecuadorDateKey()))}} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5">Hoy</button>
                      <button type="button" onClick={() => changeMonth(-1)} aria-label="Mes anterior" className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/5"><ChevronLeft size={19} /></button>
                      <button type="button" onClick={() => changeMonth(1)} aria-label="Mes siguiente" className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/5"><ChevronRight size={19} /></button>
                    </div>
                    <h3 className="font-serif text-xl font-black capitalize">{getMonthTitle(currentDate)}</h3>
                    <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">{currentMonthEvents.length} actividades</span>
                  </div>

                  <div className="hidden grid-cols-7 border-b border-slate-200 bg-slate-50 md:grid dark:border-white/10 dark:bg-white/[0.025]">
                    {WEEKDAYS.map((weekday) => <div key={weekday} className="px-2 py-3 text-center text-[10px] font-black tracking-[0.15em] text-slate-400">{weekday}</div>)}
                  </div>

                  <div className="hidden grid-cols-7 md:grid">
                    {calendarDays.map((day) => {
                      const dayEvents = filteredEvents.filter((event) => eventOccursOnDate(event, day));
                      const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                      const isToday = getLocalDateKey(day) === ecuadorDateKey();
                      return (
                        <div key={getLocalDateKey(day)} className={`min-h-32 border-b border-r border-slate-100 p-2.5 dark:border-white/5 ${isCurrentMonth ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/60 text-slate-300 dark:bg-slate-950/50 dark:text-slate-600'}`}>
                          <div className="flex items-center justify-between">
                            <span className={`flex size-7 items-center justify-center rounded-full text-xs font-black ${isToday ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' : ''}`}>{day.getDate()}</span>
                            {dayEvents.length > 0 && <span className="text-[9px] font-bold text-slate-400">{dayEvents.length}</span>}
                          </div>
                          <div className="mt-2 space-y-1.5">
                            {dayEvents.slice(0, 3).map((event) => (
                              <CalendarEventBadge 
                                key={event.id} 
                                event={event} 
                                onClick={() => setSelectedEvent(event)} 
                              />
                            ))}
                            {dayEvents.length > 3 && <p className="px-2 text-[9px] font-black text-slate-400">+{dayEvents.length - 3} más</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-3 p-4 md:hidden"><MiniMonth month={currentDate} events={currentMonthEvents} selected={dayKey} onSelect={setDayKey}/>{dayKey&&<button className="min-h-11 font-bold" onClick={()=>setDayKey('')}>Ver todo el mes</button>}
                    {currentMonthEvents.length > 0 ? currentMonthEvents.filter(e=>!dayKey||eventOccursOnDate(e,parseLocalDate(dayKey))).map((event) => {
                      const badge = formatEventDayBadge(event.start_date);
                      return (
                        <button key={event.id} type="button" onClick={() => setSelectedEvent(event)} className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-3 text-left transition hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5">
                          <span className="min-w-14 rounded-xl bg-indigo-50 px-2 py-2 text-center dark:bg-indigo-500/10">
                            <span className="block text-[9px] font-black text-indigo-600 dark:text-indigo-300">{badge.month}</span>
                            <span className="block text-xl font-black">{badge.day}</span>
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-black">{event.emoji} {event.title}</span>
                            <span className="mt-1 block truncate text-xs text-slate-600 dark:text-slate-300">{event.ministries?.name || 'Iglesia Jerusalén'}</span>
                          </span>
                        </button>
                      );
                    }) : <p className="py-8 text-center text-sm text-slate-500">No hay actividades visibles este mes.</p>}
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {!loading && (
        <section
          id="memoria-fotografica-2026"
          aria-labelledby="memoria-fotografica-2026-heading"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-8 sm:px-8"
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-72 bg-[radial-gradient(circle_at_top_left,rgba(30,58,138,0.12),transparent_42%),radial-gradient(circle_at_top_right,rgba(199,157,63,0.14),transparent_40%)]"
            />
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#C79D3F]/35 bg-[#C79D3F]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E3A8A] dark:text-[#C79D3F]">
                  <Camera size={13} aria-hidden="true" /> Archivo 2026 · {CHURCH_PHOTOS_2026.length} fotografías
                </span>
                <h2 id="memoria-fotografica-2026-heading" className="font-serif text-3xl font-black text-slate-950 dark:text-white sm:text-4xl">
                  Memoria Fotográfica de Eventos 2026
                </h2>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Recorre los momentos reales vividos por nuestra congregación durante 2026 en cultos, aniversarios, retiros y servicio comunitario.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p aria-live="polite" className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  Mostrando {visiblePhotos.length} de {groupPhotos.length} fotografías
                </p>
                <Link
                  to="/galeria-2026"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#1E3A8A] px-4 text-xs font-black text-white shadow-sm transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
                >
                  Explorar las {TOTAL_PHOTOS_2026} fotos →
                </Link>
              </div>
            </div>

            <div
              role="group"
              aria-label="Filtrar fotografías de eventos 2026 por categoría"
              className="mt-6 flex flex-wrap gap-2 border-y border-slate-200/80 py-4 dark:border-white/10"
            >
              {EVENT_PHOTO_GROUPS.map((group) => {
                const isActive = photoGroup === group.id;
                const count = getPhotosByEventGroup(group.id).length;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setPhotoGroup(group.id);
                      setShowAllPhotos(false);
                      setLightboxPhotoIndex(null);
                    }}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:focus-visible:ring-[#C79D3F] ${
                      isActive
                        ? 'bg-[#1E3A8A] text-white shadow-md dark:bg-[#C79D3F] dark:text-slate-950'
                        : 'border border-slate-200 bg-white/80 text-slate-700 hover:border-[#C79D3F]/60 hover:text-[#1E3A8A] dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#C79D3F]/50 dark:hover:text-[#C79D3F]'
                    }`}
                  >
                    <span>{group.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white dark:bg-slate-950/15 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {visiblePhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhotoIndex(index)}
                  aria-label={`Abrir fotografía ${photo.title} de ${photo.category}`}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/70 bg-slate-900 text-left shadow-sm transition duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 motion-reduce:transition-none dark:border-white/10 dark:focus-visible:ring-[#C79D3F]"
                >
                  <img
                    src={photo.url}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"
                  />
                  <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-full border border-white/20 bg-slate-950/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C79D3F] backdrop-blur-md">
                    {photo.category}
                  </span>
                  <div className="absolute inset-x-3 bottom-3">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-amber-200/90">
                      {photo.dateLabel}
                    </span>
                    <span className="mt-0.5 block line-clamp-1 font-serif text-sm font-bold text-white">
                      {photo.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {photoGroup === 'all' && groupPhotos.length > initialPhotoLimit && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllPhotos((current) => !current)}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#1E3A8A]/25 bg-white px-6 py-2.5 text-sm font-bold text-[#1E3A8A] shadow-sm transition hover:border-[#C79D3F] hover:bg-[#1E3A8A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:border-[#C79D3F]/35 dark:bg-slate-900 dark:text-[#C79D3F] dark:hover:bg-[#C79D3F] dark:hover:text-slate-950 dark:focus-visible:ring-[#C79D3F]"
                >
                  {showAllPhotos ? 'Mostrar menos fotografías' : `Ver todas (${groupPhotos.length})`}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {activeLightboxPhoto && lightboxPhotoIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseLightbox();
          }}
        >
          <div
            ref={lightboxDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-photo-lightbox-title"
            tabIndex={-1}
            className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-slate-950/90 p-4 text-white shadow-2xl backdrop-blur-xl focus:outline-none sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#C79D3F]/40 bg-[#C79D3F]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C79D3F]">
                    {activeLightboxPhoto.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-300">{activeLightboxPhoto.dateLabel}</span>
                </div>
                <h3 id="event-photo-lightbox-title" className="font-serif text-lg font-bold text-white sm:text-2xl">
                  {activeLightboxPhoto.title}
                </h3>
              </div>
              <button
                ref={lightboxCloseBtnRef}
                type="button"
                onClick={handleCloseLightbox}
                aria-label="Cerrar visor de fotografía"
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="relative my-4 flex min-h-0 flex-1 items-center justify-center px-10 sm:px-14">
              {groupPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrevLightbox}
                  aria-label="Fotografía anterior"
                  className="absolute left-0 z-10 grid size-10 place-items-center rounded-xl border border-white/15 bg-slate-900/80 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] sm:size-11"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
              )}

              <img
                src={activeLightboxPhoto.url}
                alt={activeLightboxPhoto.alt}
                className="max-h-[60dvh] max-w-full rounded-2xl border border-white/10 object-contain shadow-xl"
              />

              {groupPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextLightbox}
                  aria-label="Fotografía siguiente"
                  className="absolute right-0 z-10 grid size-10 place-items-center rounded-xl border border-white/15 bg-slate-900/80 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] sm:size-11"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row">
              <p className="text-center text-sm text-slate-200 sm:text-left">{activeLightboxPhoto.caption}</p>
              <span
                aria-live="polite"
                className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold tabular-nums text-[#C79D3F]"
              >
                {lightboxPhotoIndex + 1} / {groupPhotos.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {selectedEvent && <EventDetailsDialog event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
      {showPdfDialog && <CalendarPdfDialog title="Exportar calendario" onClose={() => setShowPdfDialog(false)} onExport={handleExportPdf} />}
    </main>
  );
};

export default Events;
