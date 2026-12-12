import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock } from 'lucide-react';
import type { Event as DbEvent } from '../../../types';
import type { PageSection } from '../types';
import { EventsReactBitsSpotlight } from './EventsReactBitsSpotlight';
import { contentCardLinkClass } from './ContentCardStyles';

interface EventsSectionProps {
  sectionData: PageSection;
  events: DbEvent[];
  loading: boolean;
  error?: unknown;
}

const formatEventDate = (dateStr: string) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return {
    day: date.toLocaleDateString('es-EC', { day: '2-digit' }),
    month: date.toLocaleDateString('es-EC', { month: 'short' }).replace('.', '').toUpperCase(),
  };
};

const formatTime = (timeStr: string | null) => {
  if (!timeStr) return 'Todo el día';
  const [hour, minutes] = timeStr.split(':');
  const hours = Number(hour);
  return `${hours % 12 || 12}:${minutes} ${hours >= 12 ? 'PM' : 'AM'}`;
};

export const EventsSection = ({ sectionData, events, loading, error }: EventsSectionProps) => {
  const [failedEventCovers, setFailedEventCovers] = useState<Record<string, boolean>>({});

  return (
    <section id="events" aria-labelledby="home-events-title" className="mx-auto max-w-7xl scroll-mt-24 space-y-10 px-4 md:px-8">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-church-gold-emphasis">Nos reunimos en comunidad</p>
          <h2 id="home-events-title" className="editorial-heading-accent font-serif text-3xl font-bold text-slate-900 dark:text-white md:text-4xl">{sectionData.title || 'Próximos Eventos'}</h2>
          {sectionData.subtitle && <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{sectionData.subtitle}</p>}
        </div>
        <Link to="/eventos" className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-amber-600 hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-white/20 dark:text-white dark:hover:text-amber-200">
          Ver calendario completo <ArrowRight size={16} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>

      {loading ? (
        <div role="status" className="py-10 text-center text-sm text-slate-600 dark:text-slate-300">Cargando próximos eventos…</div>
      ) : error ? (
        <p role="status" className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">No se pudieron cargar los eventos. Inténtalo más tarde.</p>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const date = formatEventDate(event.start_date);
            const showCover = event.cover_image_url && !failedEventCovers[event.id];
            return (
              <EventsReactBitsSpotlight key={event.id}>
              <Link to="/eventos" className={contentCardLinkClass}>
                <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white">
                  {showCover ? (
                    <img loading="lazy" src={event.cover_image_url!} onError={() => setFailedEventCovers((current) => ({ ...current, [event.id]: true }))} alt="" className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
                  ) : (
                    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
                      <div className="absolute -right-8 -top-20 size-64 rounded-full border border-white/10 bg-blue-400/10" />
                      <div className="absolute -right-1 -top-12 size-48 rounded-full border border-amber-200/20" />
                      <CalendarDays size={80} strokeWidth={0.8} className="absolute bottom-5 right-7 text-white/15 motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:-rotate-6" />
                    </div>
                  )}
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" />
                  <span className="absolute left-5 top-5 flex min-w-16 flex-col items-center rounded-2xl border border-white/30 bg-slate-950/70 px-3 py-2 text-white shadow-lg backdrop-blur-md">
                    <span className="font-serif text-2xl font-bold leading-none">{date.day}</span>
                    <span className="mt-1 text-[10px] font-bold tracking-[0.16em]">{date.month}</span>
                  </span>
                  <span aria-hidden="true" className="absolute bottom-4 left-5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/90">Iglesia Jerusalén</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="mb-3 w-fit rounded-full bg-church-gold-emphasis-soft px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-church-gold-emphasis">{event.ministries?.name || 'General'}</span>
                  <h3 className="break-words font-serif text-xl font-bold leading-tight text-slate-900 transition-colors group-hover:text-church-gold-emphasis dark:text-white">{event.emoji && <span aria-hidden="true" className="mr-2">{event.emoji}</span>}{event.title}</h3>
                  <p className="mt-3 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">{event.description || 'Te invitamos a participar en esta actividad con nosotros.'}</p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><Clock size={15} aria-hidden="true" />{formatTime(event.start_time)}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-church-gold-emphasis">Ver eventos <ArrowRight size={14} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" /></span>
                  </div>
                </div>
              </Link>
              </EventsReactBitsSpotlight>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-white/15 dark:bg-slate-900/70">
          <CalendarDays className="mx-auto mb-3 text-church-gold-emphasis" size={32} aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No hay eventos especiales programados próximamente.</p>
        </div>
      )}
    </section>
  );
};
