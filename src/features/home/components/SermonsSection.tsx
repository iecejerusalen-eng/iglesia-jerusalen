import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Headphones,
  List,
  Play,
  Search,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import type { Sermon } from '../../../types';
import type { PageSection } from '../types';
import { getYoutubeId } from '../utils';
import './sermonLibrary.css';

interface SermonsSectionProps {
  sectionData: PageSection;
  sermons: Sermon[];
  loading: boolean;
  error?: unknown;
}

const bookmarkKey = 'jerusalen:home-sermons:v1';
const cover = '/images/cuadrangular/palabra-abierta.webp';
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const speaker = (s: string) => s?.trim().replace(/^pastor\s+/i, '') || '';
const dateFormat = new Intl.DateTimeFormat('es-EC', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'America/Guayaquil',
});

function indexMessage(message: Sermon) {
  let body = message.content || '';
  if (body.trim().startsWith('[')) {
    try {
      const blocks = JSON.parse(body);
      if (Array.isArray(blocks))
        body = blocks.map((b) => [b?.title, b?.text, b?.caption].filter(Boolean).join(' ')).join(' ');
    } catch {
      /* Las prédicas anteriores también admiten texto plano. */
    }
  }
  body = body
    .replace(/<[^>]*>|&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const raw = message.date || message.created_at;
  const date = new Date(raw?.length === 10 ? raw + 'T12:00:00Z' : raw);
  const when = Number.isNaN(date.valueOf()) ? '' : dateFormat.format(date);
  const video = getYoutubeId(message.youtube_url);
  const image =
    message.metadata?.cover_image_url ||
    message.thumbnail_url ||
    (video ? 'https://img.youtube.com/vi/' + video + '/hqdefault.jpg' : cover);
  const author = speaker(message.pastor_name);
  return {
    message,
    author,
    when,
    image,
    body,
    search: normalize([message.title, author, when, body].join(' ')),
  };
}

function readSaved(): string[] {
  try {
    const values = JSON.parse(localStorage.getItem(bookmarkKey) || '[]');
    return Array.isArray(values) ? values.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export const SermonsSection = ({ sectionData, sermons, loading, error }: SermonsSectionProps) => {
  const entries = useMemo(() => sermons.map(indexMessage), [sermons]);
  const [query, setQuery] = useState('');
  const [author, setAuthor] = useState('');
  const [format, setFormat] = useState('');
  const [saved, setSaved] = useState(readSaved);
  const [onlySaved, toggleSaved] = useState(false);
  const [selected, select] = useState('');
  const [showList, toggleList] = useState(false);
  const [direction, setDirection] = useState(1);
  const list = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const words = normalize(query).split(/\s+/);
  const filtered = entries.filter(
    (e) =>
      (!author || e.author === author) &&
      (!onlySaved || saved.includes(e.message.id)) &&
      (!format ||
        (format === 'text' ? e.body : format === 'video' ? e.message.youtube_url : e.message.audio_url)) &&
      words.every((w) => e.search.includes(w)),
  );
  const index = Math.max(
    0,
    filtered.findIndex((e) => e.message.id === selected),
  );
  const active = filtered[index];
  const current = active?.message;
  const marked = current && saved.includes(current.id);
  const authors = [...new Set(entries.map((e) => e.author).filter(Boolean))];
  const path = current ? '/predicas/' + current.id : '';
  const reset = () => {
    setQuery('');
    setFormat('');
    setAuthor('');
    toggleSaved(false);
    select('');
  };
  const go = (step: number) => {
    if (filtered.length < 2) return;
    const next = (index + step + filtered.length) % filtered.length;
    setDirection(Math.sign(step));
    select(filtered[next].message.id);
    const row = list.current?.children[next] as HTMLElement | undefined;
    if (row && list.current)
      list.current.scrollTo?.({
        top: row.offsetTop - (list.current.clientHeight - row.offsetHeight) / 2,
        behavior: reduced ? 'instant' : 'smooth',
      });
  };
  const save = () => {
    const next = marked ? saved.filter((id) => id !== current.id) : [...saved, current.id];
    try {
      localStorage.setItem(bookmarkKey, JSON.stringify(next));
      setSaved(next);
      toast.success(marked ? 'Mensaje retirado de guardados' : 'Mensaje guardado en este navegador');
    } catch {
      toast.error('Este navegador no permite guardar mensajes.');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).href);
      toast.success('Enlace copiado');
    } catch {
      toast.error('No se pudo copiar. Abre la prédica para compartir su dirección.');
    }
  };
  const Icon = current?.youtube_url ? Play : current?.audio_url ? Headphones : BookOpen;
  return (
    <section id="sermons" aria-labelledby="home-sermons-title">
      <div className="sl-library">
        <header>
          <div>
            <span className="sl-label">
              <BookOpen size={16} />
              Una palabra para ti
            </span>
            <h2 id="home-sermons-title">{sectionData.title || 'Últimas prédicas'}</h2>
            {sectionData.subtitle && <p>{sectionData.subtitle}</p>}
          </div>
          <Link to="/predicas">
            Todos los mensajes <ArrowUpRight size={18} />
          </Link>
        </header>
        {loading ? (
          <p role="status">Cargando mensajes…</p>
        ) : error ? (
          <p role="status">No se pudieron cargar los mensajes. Inténtalo más tarde.</p>
        ) : !sermons.length ? (
          <p>No hay mensajes disponibles por el momento.</p>
        ) : (
          <>
            <div className="sl-filters" role="search" aria-label="Buscar en las últimas prédicas">
              <label>
                <Search size={19} />
                <input
                  type="search"
                  aria-label="Buscar en las últimas prédicas"
                  placeholder="Buscar tema, texto o predicador"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    select('');
                  }}
                />
              </label>
              <select
                aria-label="Predicador"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  select('');
                }}
              >
                <option value="">Predicadores</option>
                {authors.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <select
                aria-label="Formato"
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value);
                  select('');
                }}
              >
                <option value="">Formatos</option>
                {entries.some((e) => e.body) && <option value="text">Lectura</option>}
                {entries.some((e) => e.message.youtube_url) && <option value="video">Video</option>}
                {entries.some((e) => e.message.audio_url) && <option value="audio">Audio</option>}
              </select>
              <button
                aria-label="Guardados en este navegador"
                aria-pressed={onlySaved}
                title="Guardados en este navegador"
                onClick={() => {
                  toggleSaved(!onlySaved);
                  select('');
                }}
              >
                <Bookmark size={17} fill={onlySaved ? 'currentColor' : 'none'} />
                <span>Guardados</span>
              </button>
              {(author || query || format || onlySaved) && (
                <button aria-label="Limpiar filtros" title="Limpiar filtros" onClick={reset}>
                  <X size={18} />
                </button>
              )}
            </div>
            {!current ? (
              <div className="sl-empty" role="status">
                {onlySaved && !saved.length
                  ? 'Guarda un mensaje con el marcador para encontrarlo aquí.'
                  : 'No hay mensajes con esos filtros.'}
                <button onClick={reset}>Mostrar todos</button>
              </div>
            ) : (
              <div className="sl-layout">
                <div className="sl-feature">
                  <motion.div
                    className="sl-frame"
                    key={current.id}
                    initial={reduced ? false : { opacity: 0.5, x: direction * 24, rotateY: direction * 5 }}
                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                    transition={{ duration: reduced ? 0 : 0.42, ease: [0.2, 0.7, 0.25, 1] }}
                    drag={filtered.length > 1 && !reduced ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.22}
                    onDragEnd={(_, info) => {
                      if (Math.abs(info.offset.x) > 46) go(info.offset.x < 0 ? 1 : -1);
                    }}
                  >
                    <img
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      src={active.image}
                      onError={(e) => {
                        if (e.currentTarget.getAttribute('src') !== cover) e.currentTarget.src = cover;
                      }}
                    />
                    <div className="sl-glass">
                      <p>{[current.pastor_name, active.when].filter(Boolean).join(' · ')}</p>
                      <h3>
                        <Link to={path}>{current.title}</Link>
                      </h3>
                      <Link className="sl-open" to={path}>
                        <Icon size={17} />
                        {current.youtube_url
                          ? 'Ver prédica'
                          : current.audio_url
                            ? 'Escuchar prédica'
                            : active.body
                              ? 'Leer prédica'
                              : 'Abrir prédica'}
                      </Link>
                    </div>
                  </motion.div>
                  <div className="sl-actions">
                    <button
                      onClick={save}
                      aria-label={marked ? 'Quitar de guardados' : 'Guardar mensaje'}
                      title={marked ? 'Quitar de guardados' : 'Guardar mensaje'}
                      aria-pressed={marked}
                    >
                      <Bookmark size={19} fill={marked ? 'currentColor' : 'none'} />
                    </button>
                    <button onClick={copy} aria-label="Copiar enlace" title="Copiar enlace">
                      <Copy size={18} />
                    </button>
                  </div>
                </div>
                <div className="sl-browser">
                  <div className="sl-controls">
                    <span role="status">
                      {index + 1} de {filtered.length}
                    </span>
                    <button
                      className="sl-toggle"
                      aria-expanded={showList}
                      onClick={() => toggleList(!showList)}
                    >
                      <List size={16} />
                      {showList ? 'Ocultar' : 'Lista'}
                    </button>
                    <button
                      aria-label="Prédica anterior"
                      disabled={filtered.length < 2}
                      onClick={() => go(-1)}
                    >
                      <ChevronLeft />
                    </button>
                    <button
                      aria-label="Prédica siguiente"
                      disabled={filtered.length < 2}
                      onClick={() => go(1)}
                    >
                      <ChevronRight />
                    </button>
                  </div>
                  <div
                    ref={list}
                    className="sl-list"
                    data-open={showList}
                    key={JSON.stringify([query, author, format, onlySaved])}
                  >
                    {filtered.map(({ message: m, when, author: name }, i) => (
                      <button
                        key={m.id}
                        aria-current={i === index}
                        onClick={() => {
                          go(i - index);
                          toggleList(false);
                        }}
                      >
                        <span>
                          {m.youtube_url ? (
                            <Play size={16} />
                          ) : m.audio_url ? (
                            <Headphones size={16} />
                          ) : (
                            String(i + 1).padStart(2, '0')
                          )}
                        </span>
                        <span>
                          <strong>{m.title}</strong>
                          <small>{[name, when].filter(Boolean).join(' · ')}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
