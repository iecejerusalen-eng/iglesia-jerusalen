import { useEffect, useRef, useState, useId } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, Pause, Play, X } from 'lucide-react';
import { assemble, readGallery, useGallerySources, type Album, type Photo } from './albums';
import './gallery.css';

function Picture({ photo, loading = 'lazy' }: { photo: Photo; loading?: 'eager' | 'lazy' }) {
  const [failed, setFailed] = useState(false);
  const fallback = photo.caption?.toLowerCase().includes('enseñanza') ? '/products/biblia-estudio.webp' : '';
  if (failed && !fallback)
    return (
      <span className="cg-missing">
        <Images />
        Imagen no disponible
      </span>
    );
  return (
    <img
      loading={loading}
      decoding="async"
      src={failed ? fallback : photo.url}
      alt={photo.alt || photo.caption || ''}
      onError={() => setFailed(true)}
    />
  );
}

function Viewer({
  album,
  close,
  motion,
  next,
}: {
  album: Album;
  next?: (step: number) => void;
  close: () => void;
  motion: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = album.photos.length;
  const photo = album.photos[index];
  const move = (step: number) => {
    if (total === 1) next?.(step);
    else setIndex((i) => (i + step + total) % total);
  };
  useEffect(() => {
    const el = dialog.current!;
    const restore = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previous = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      document.body.style.overflow = restore;
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % total), 4500);
    return () => clearInterval(timer);
  }, [playing, total]);
  useEffect(() => {
    dialog.current
      ?.querySelector('[aria-current=true]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index]);
  return createPortal(
    <dialog
      ref={dialog}
      className="cg-view"
      data-motion={motion}
      aria-label={album.name}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className="cg-view-inner">
        <div className="cg-tools">
          <strong>{album.name}</strong>
          <span>
            {index + 1} / {total}
          </span>
          {total > 1 && (
            <button aria-label={playing ? 'Pausar' : 'Reproducir'} onClick={() => setPlaying(!playing)}>
              {playing ? <Pause /> : <Play />}
            </button>
          )}
          <button aria-label="Cerrar galería" onClick={close}>
            <X />
          </button>
        </div>
        <div
          className="cg-stage"
          onTouchStart={(e) => {
            start.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
          }}
          onTouchEnd={(e) => {
            if (!start.current || e.touches.length) return;
            const [x, y] = start.current;
            start.current = null;
            const dx = e.changedTouches[0].clientX - x;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y))
              move(dx < 0 ? 1 : -1);
          }}
        >
          <Picture key={photo.id} photo={photo} loading="eager" />
          {total > 1 && (
            <>
              <button aria-label="Foto anterior" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <button aria-label="Foto siguiente" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
        {next && (
          <div className="cg-next">
            <button onClick={() => next(-1)}>← Álbum anterior</button>
            <button onClick={() => next(1)}>Álbum siguiente →</button>
          </div>
        )}
        <div className="cg-caption" aria-live={playing ? 'off' : 'polite'}>
          {photo.caption && <p>{photo.caption}</p>}
          {album.description && <p>{album.description}</p>}
          {album.slug && (
            <Link to={'/ministerios/' + album.slug} onClick={close}>
              Conoce {album.name} ↗
            </Link>
          )}
        </div>
        {total > 1 && (
          <div className="cg-thumbs">
            {album.photos.map((p, i) => (
              <button
                key={p.id}
                aria-label={'Ver foto ' + (i + 1)}
                aria-current={i === index}
                onClick={() => setIndex(i)}
              >
                <Picture photo={p} />
              </button>
            ))}
          </div>
        )}
      </div>
    </dialog>,
    document.body,
  );
}

export function CommunityGallery({
  blocks,
  title,
  subtitle,
}: {
  blocks: unknown[];
  title: string;
  subtitle: string;
}) {
  const config = readGallery(blocks);
  const { sources, loading, failed, retry } = useGallerySources();
  const albums = assemble(config, sources).filter(
    (a) => !a.hidden && a.photos.length && config.tabs.some((t) => t.id === a.tab && !t.hidden),
  );
  const tabs = [...config.tabs.filter((t) => !t.hidden), { id: 'all', name: 'Todo' }];
  const [chosen, choose] = useState('');
  const current = tabs.find((t) => t.id === (chosen || config.initial)) || tabs[0];
  const [query, search] = useState('');
  const [expanded, expand] = useState(false);
  const [open, setOpen] = useState<Album | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const id = useId();
  const filtered = current.id === 'all' ? albums : albums.filter((a) => a.tab === current.id);
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const results =
    expanded && query.trim()
      ? filtered.filter((a) =>
          normalize([a.name, a.description, ...a.photos.map((p) => p.caption)].join(' ')).includes(
            normalize(query.trim()),
          ),
        )
      : filtered;
  const select = (i: number) => {
    const tab = tabs[i];
    search('');
    choose(tab.id);
    expand(false);
    const button = document.getElementById(id + tab.id);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  };
  const slide = (direction: number) => {
    const row = rail.current;
    if (!row) return;
    const end = row.scrollWidth - row.clientWidth;
    const distance =
      (row.children[1] as HTMLElement)?.offsetLeft - (row.children[0] as HTMLElement)?.offsetLeft;
    row.scrollTo({
      left:
        direction > 0 && row.scrollLeft >= end - 2
          ? 0
          : direction < 0 && row.scrollLeft < 2
            ? end
            : row.scrollLeft + direction * distance,
    });
  };
  return (
    <section className="cg" aria-label={title} data-motion={config.motion}>
      <header>
        {config.badge && (
          <span>
            <Images size={16} />
            {config.badge}
          </span>
        )}
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </header>
      <div className="cg-tools">
        <div role="tablist" aria-label="Colecciones" className="cg-tabs">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              id={id + t.id}
              role="tab"
              aria-selected={t.id === current.id}
              aria-controls={id + 'panel'}
              tabIndex={t.id === current.id ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                const target = (
                  {
                    ArrowRight: (i + 1) % tabs.length,
                    ArrowLeft: (i + tabs.length - 1) % tabs.length,
                    Home: 0,
                    End: tabs.length - 1,
                  } as Record<string, number>
                )[e.key];
                if (target !== undefined) {
                  e.preventDefault();
                  select(target);
                }
              }}
            >
              {t.name}{' '}
              <small>{t.id === 'all' ? albums.length : albums.filter((a) => a.tab === t.id).length}</small>
            </button>
          ))}
        </div>
        {!expanded && filtered.length > 1 && (
          <div className="cg-arrows">
            <button aria-label="Álbum anterior" onClick={() => slide(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Álbum siguiente" onClick={() => slide(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {failed && (
        <p role="status">
          Faltan algunas colecciones. <button onClick={retry}>Reintentar</button>
        </p>
      )}
      <div role="tabpanel" id={id + 'panel'} aria-labelledby={id + current.id}>
        {expanded && (
          <input
            className="cg-search"
            type="search"
            aria-label="Buscar álbum"
            placeholder="Buscar por nombre, fecha o descripción"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        )}
        {!results.length ? (
          <p className="cg-empty" role="status">
            {query
              ? 'No encontramos coincidencias.'
              : loading
                ? 'Cargando álbumes…'
                : 'Aún no hay álbumes en esta pestaña.'}
          </p>
        ) : (
          <div ref={rail} key={current.id} className={expanded ? 'cg-grid' : 'cg-rail'}>
            {results.map((a, i) => (
              <button
                className="cg-card"
                key={a.id}
                style={{ animationDelay: Math.min(i, 3) * 70 + 'ms' }}
                onClick={() => setOpen(a)}
                aria-label={
                  'Abrir ' + a.name + ', ' + a.photos.length + (a.photos.length === 1 ? ' foto' : ' fotos')
                }
              >
                <Picture key={a.photos[0].url} photo={a.photos[0]} />
                <span className="cg-count">
                  <Images size={15} />
                  {a.photos.length} {a.photos.length === 1 ? 'foto' : 'fotos'}
                </span>
                <span className="cg-glass">
                  <strong>{a.name}</strong>
                  <span>
                    {a.description || a.photos[0].caption || tabs.find((t) => t.id === a.tab)?.name}
                  </span>
                  <b>
                    {a.photos.length > 1 ? 'Ver fotos' : 'Ampliar'} <ArrowUpRight size={16} />
                  </b>
                </span>
              </button>
            ))}
          </div>
        )}
        {filtered.length > 1 && (
          <button
            className="cg-more"
            onClick={() => {
              search('');
              expand(!expanded);
              if (expanded) document.getElementById(id + current.id)?.scrollIntoView({ block: 'center' });
            }}
          >
            {expanded ? 'Volver al carrusel' : 'Ver todos los álbumes (' + filtered.length + ')'}
          </button>
        )}
      </div>
      {open && (
        <Viewer
          key={open.id}
          album={open}
          next={
            results.length > 1
              ? (step) =>
                  setOpen(
                    results[
                      (results.findIndex((a) => a.id === open.id) + step + results.length) % results.length
                    ],
                  )
              : undefined
          }
          close={() => setOpen(null)}
          motion={config.motion}
        />
      )}
    </section>
  );
}
