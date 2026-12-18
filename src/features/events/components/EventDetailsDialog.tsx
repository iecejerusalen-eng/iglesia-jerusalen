import EventCover from './EventCover';
import {createPortal} from 'react-dom';
import {toast} from 'sonner';
import {eventInfo,eventLink} from '../utils/eventInfo';
import {useRef,useEffect} from 'react';
import { CalendarPlus, CalendarRange, Clock3, MapPin, Repeat2, UserRound, X } from 'lucide-react';
import type { Event as DbEvent } from '../../../types';
import { ShowRouteButton } from '@/components/map/ShowRouteButton';
import { formatEventDateRange, formatEventTime } from '../utils/eventPresentation';
import { buildGoogleCalendarUrl,calendarFile } from '../utils/googleCalendar';

interface EventDetailsDialogProps {
  event: DbEvent;
  onClose: () => void;
}

export default function EventDetailsDialog({ event, onClose }: EventDetailsDialogProps) {
  const panel=useRef<HTMLElement>(null);
  const info=eventInfo(event);
  const ics='data:text/calendar;charset=utf-8,'+encodeURIComponent(calendarFile(event));
  useEffect(() => {
    const previous=document.activeElement;
    panel.current?.querySelector('button')?.focus({preventScroll:true});
    const handleKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape') onClose();
      if(keyboardEvent.key==='Tab'&&panel.current){
        const nodes=panel.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]');
        const first=nodes[0],last=nodes[nodes.length-1];
        if(keyboardEvent.shiftKey&&document.activeElement===first){keyboardEvent.preventDefault();last.focus()}
        else if(!keyboardEvent.shiftKey&&document.activeElement===last){keyboardEvent.preventDefault();first.focus()}
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if(previous instanceof HTMLElement)previous.focus({preventScroll:true});
    };
  }, [onClose]);

  const hasDestination = event.latitude != null && event.longitude != null;

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(mouseEvent) => {
      if (mouseEvent.target === mouseEvent.currentTarget) onClose();
    }}>
      <section ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-detail-title"
        className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl dark:bg-slate-950 sm:rounded-[2rem]"
      >
        <div className="relative flex min-h-48 items-end overflow-hidden bg-gradient-to-br from-sky-800 via-blue-950 to-fuchsia-950 sm:min-h-64">
          <EventCover url={event.cover_image_url} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />

          <button type="button" onClick={onClose} aria-label="Cerrar detalles" className="absolute right-4 top-4 z-10 rounded-full bg-black/35 p-2.5 text-white backdrop-blur-md transition hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <X size={20} />
          </button>

          <div className="relative w-full px-5 pb-5 pt-20 text-white sm:px-9">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] backdrop-blur-md">
              {info.department || 'Iglesia Jerusalén'}
            </span>
            <h2 id="event-detail-title" className="mt-3 max-w-3xl text-2xl font-black leading-tight sm:text-5xl">
              {event.emoji && <span className="mr-3" aria-hidden="true">{event.emoji}</span>}
              {event.title}
            </h2>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_18rem]">
          <div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                <CalendarRange size={18} className="text-indigo-600 dark:text-indigo-300" />
                <p className="mt-2 text-xs font-black uppercase tracking-wider text-slate-400">Fecha</p>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{formatEventDateRange(event.start_date, event.end_date)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                <Clock3 size={18} className="text-indigo-600 dark:text-indigo-300" />
                <p className="mt-2 text-xs font-black uppercase tracking-wider text-slate-400">Horario</p>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{formatEventTime(event.start_time, event.end_time)}</p>
              </div>
            </div>

            <div className="mt-7">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">Sobre esta actividad</p>
              <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-600 dark:text-slate-300">
                {info.description || (info.tags.length?'': 'Pronto compartiremos más información sobre esta actividad.')}
              </p>
            </div>

            <div className="ij-event-tags">{info.tags.map(t=><span key={t}>{t}</span>)}</div>
            <div className="mt-3 flex flex-wrap gap-3">
              {event.is_recurring && (
                <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <Repeat2 size={14} /> Evento recurrente
                </span>
              )}
              {event.leaders_in_charge?.map((leader) => (
                <span key={leader} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-white/5 dark:text-slate-300">
                  <UserRound size={14} /> {leader}
                </span>
              ))}
            </div>
          </div>

          <aside className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Agregar al calendario</p>
            {event.location_name && (
              <div className="flex items-start gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <MapPin size={17} className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                <span>{event.location_name}</span>
              </div>
            )}

            <a
              href={buildGoogleCalendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <CalendarPlus size={17} /> Google Calendar
            </a>
            <a className="flex min-h-11 items-center justify-center rounded-xl bg-sky-100 p-3 text-center text-sm font-bold text-sky-950" download={'evento-'+event.start_date+'.ics'} href={ics}>Descargar .ics · Apple y Outlook</a>
            <button className="min-h-11 w-full rounded-xl border border-slate-400/60 text-sm font-bold text-slate-800 dark:text-white" onClick={async()=>{try{await navigator.clipboard.writeText(eventLink(event.id));toast.success('Enlace copiado')}catch{toast.error('No se pudo copiar el enlace')}}}>Copiar enlace</button>
            {(!event.start_time||!event.end_time)&&<p className="text-xs leading-5 text-slate-600 dark:text-slate-300">Se guarda como día completo. {event.start_time?'La hora de inicio figura en las notas.':'Horario por confirmar.'}</p>}

            {hasDestination && (
              <ShowRouteButton
                destination={{
                  lat: event.latitude as number,
                  lng: event.longitude as number,
                  name: event.location_name || event.title,
                  address: event.location_name || 'Milagro, Ecuador',
                }}
                origin={event.origin_lat != null && event.origin_lng != null ? {
                  lat: event.origin_lat,
                  lng: event.origin_lng,
                  name: event.origin_name || 'Punto de partida',
                } : undefined}
                title={`Ruta hacia ${event.title}`}
                label="Ver ruta / Cómo llegar"
                variant="outline"
                size="md"
                className="w-full"
              />
            )}
          </aside>
        </div>
      </section>
    </div>,document.body
  );
}
