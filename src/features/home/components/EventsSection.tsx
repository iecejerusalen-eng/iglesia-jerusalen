import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Event as DbEvent } from '../../../types';
import { getFallbackEventImage } from '../../../data/churchPhotos2026';
import type { PageSection } from '../types';
import { ecuadorDateKey } from '../../../utils/dateInEcuador';
import { MiniMonth } from '../../events/components/MiniMonth';
import EventDetailsDialog from '../../events/components/EventDetailsDialog';
import { eventInfo, matchesEvent } from '../../events/utils/eventInfo';
import { formatEventDateRange, formatEventTime, parseLocalDate } from '../../events/utils/eventPresentation';
import './homeAgenda.css';

interface EventsSectionProps {
  sectionData: PageSection;
  events: DbEvent[];
  loading: boolean;
  error?: unknown;
}
const modes = [
  { name: 'Mes', icon: CalendarDays },
  { name: 'Tarjetas', icon: LayoutGrid },
  { name: 'Lista', icon: List },
];
export const EventsSection = ({ sectionData, events, loading, error }: EventsSectionProps) => {
  const today = ecuadorDateKey();
  const [mode, setMode] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(max-width: 600px)')?.matches ? 1 : 0,
  );
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [tag, setTag] = useState('');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<DbEvent | null>(null);
  const [limit, setLimit] = useState(6);
  const [failedEventCovers, setFailedEventCovers] = useState<Record<string, boolean>>({});
  const reduced = useReducedMotion();
  const tags = [...new Set(events.flatMap((e) => eventInfo(e).tags))];
  const filtered = events.filter((e) => matchesEvent(e, query) && (!tag || eventInfo(e).tags.includes(tag)));
  const monthKey = month || (filtered[0]?.start_date > today ? filtered[0].start_date : today).slice(0, 7);
  const date = parseLocalDate(monthKey + '-01');
  const monthEvents = filtered.filter(
    (e) => e.start_date.slice(0, 7) <= monthKey && (e.end_date || e.start_date).slice(0, 7) >= monthKey,
  );
  const visible =
    mode !== 0
      ? filtered
      : day
        ? monthEvents.filter((e) => e.start_date <= day && (e.end_date || e.start_date) >= day)
        : monthEvents;
  const shift = (step: number) => {
    const next = new Date(Date.UTC(date.getFullYear(), date.getMonth() + step, 1));
    setMonth(next.toISOString().slice(0, 7));
    setDay('');
    setLimit(6);
  };
  const resetDate = () => {
    setDay('');
    setMonth('');
    setLimit(6);
  };
  const reset = () => {
    resetDate();
    setTag('');
    setQuery('');
  };
  return (
    <section id="events" className="ha" aria-labelledby="home-events-title">
      <header>
        <div>
          <span className="ha-kicker">
            <CalendarDays size={17} />
            Nos reunimos en comunidad
          </span>
          <h2 id="home-events-title">{sectionData.title || 'Próximos eventos'}</h2>
          {sectionData.subtitle && <p>{sectionData.subtitle}</p>}
        </div>
        <Link to="/eventos">
          Calendario completo <ArrowUpRight size={17} />
        </Link>
      </header>
      {loading ? (
        <p role="status">Cargando eventos…</p>
      ) : error ? (
        <p role="status">No se pudieron cargar los eventos. Inténtalo más tarde.</p>
      ) : !events.length ? (
        <p>No hay eventos especiales programados próximamente.</p>
      ) : (
        <>
          <div className="ha-tools">
            <div className="ha-modes" role="group" aria-label="Vista de eventos">
              {modes.map(({ name, icon: Icon }, i) => (
                <button
                  key={name}
                  aria-pressed={mode === i}
                  onClick={() => {
                    setMode(i);
                    resetDate();
                  }}
                >
                  {mode === i && (
                    <motion.span
                      className="ha-selected"
                      layoutId="agenda-selection"
                      transition={{ duration: reduced ? 0 : 0.28 }}
                    />
                  )}
                  <Icon size={16} />
                  {name}
                </button>
              ))}
            </div>
            <label>
              <Search size={17} />
              <input
                type="search"
                placeholder="Buscar eventos"
                aria-label="Buscar próximos eventos"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  resetDate();
                }}
              />
            </label>
            {tags.length > 0 && (
              <select
                aria-label="Filtrar por etiqueta"
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
                  resetDate();
                }}
              >
                <option value="">Etiquetas</option>
                {tags.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            )}
          </div>
          <div className={'ha-content ha-mode-' + mode} key={mode}>
            {mode === 0 && (
              <div className="ha-month">
                <div className="ha-nav">
                  <button aria-label="Mes anterior" onClick={() => shift(-1)}>
                    <ChevronLeft />
                  </button>
                  <strong aria-live="polite">
                    {date.toLocaleDateString('es-EC', { month: 'long', year: 'numeric' })}
                  </strong>
                  <button aria-label="Mes siguiente" onClick={() => shift(1)}>
                    <ChevronRight />
                  </button>
                </div>
                <MiniMonth month={date} events={monthEvents} selected={day} onSelect={setDay} />
                <div className="ha-nav">
                  <button
                    onClick={() => {
                      setMonth(today.slice(0, 7));
                      setDay('');
                    }}
                  >
                    Hoy
                  </button>
                  <button onClick={resetDate}>
                    Próximo evento <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            )}
            <div className="ha-results">
              <div className="ha-status">
                <span role="status">
                  {visible.length} {visible.length === 1 ? 'actividad' : 'actividades'}
                  {day ? ' · ' + formatEventDateRange(day, day) : ''}
                </span>
                {(day || tag || query) && (
                  <button onClick={reset}>
                    Limpiar <X size={14} />
                  </button>
                )}
              </div>
              {!visible.length ? (
                <div className="ha-none">
                  <p>{filtered.length ? 'Sin actividades para este mes.' : 'No hay coincidencias.'}</p>
                  <button onClick={reset}>Ver próximos eventos</button>
                </div>
              ) : (
                <div className="ha-cards" key={monthKey + day + tag + query}>
                  {visible.slice(0, limit).map((event, i) => {
                    const info = eventInfo(event);
                    const hasCustomCover = Boolean(event.cover_image_url) && !failedEventCovers[event.id];
                    const coverSrc = hasCustomCover
                      ? event.cover_image_url!
                      : getFallbackEventImage(event.title, event.ministries?.name);
                    return (
                      <button
                        key={event.id}
                        className="ha-card"
                        style={{ animationDelay: Math.min(i, 3) * 65 + 'ms' }}
                        onClick={() => setPreview(event)}
                        aria-label={'Vista previa de ' + event.title}
                      >
                        <span className="ha-image">
                          <img
                            src={coverSrc}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            onError={() => {
                              if (hasCustomCover) {
                                setFailedEventCovers((current) => ({ ...current, [event.id]: true }));
                              }
                            }}
                          />
                          <span>
                            <b>{event.start_date.slice(-2)}</b>
                            {parseLocalDate(event.start_date)
                              .toLocaleDateString('es-EC', { month: 'short' })
                              .replace('.', '')}
                          </span>
                        </span>
                        <span className="ha-text">
                          <small>{info.tags.slice(0, 2).join(' · ') || 'Iglesia Jerusalén'}</small>
                          <strong>{event.title}</strong>
                          {event.start_date !== event.end_date && (
                            <span>{formatEventDateRange(event.start_date, event.end_date)}</span>
                          )}
                          <span>
                            <Clock3 size={14} />
                            {formatEventTime(event.start_time, event.end_time)}
                          </span>
                        </span>
                        <ArrowUpRight size={20} />
                      </button>
                    );
                  })}
                </div>
              )}
              {visible.length > limit && (
                <button className="ha-more" onClick={() => setLimit((n) => n + 6)}>
                  Ver más actividades
                </button>
              )}
            </div>
          </div>
        </>
      )}
      {preview && <EventDetailsDialog event={preview} onClose={() => setPreview(null)} />}
    </section>
  );
};
