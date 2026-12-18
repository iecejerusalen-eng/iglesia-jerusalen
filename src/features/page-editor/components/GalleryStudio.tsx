import { useState } from 'react';
import MediaUploader from '../../../components/common/MediaUploader';
import MediaSearchModal from '../../../components/admin/MediaSearchModal';
import { useConfirmStore } from '../../../store/useConfirmStore';
import {
  assemble,
  readGallery,
  useGallerySources,
  type Album,
  type Photo,
  type Settings,
} from '../../home/gallery/albums';
import './galleryStudio.css';

type Blocks = Record<string, unknown>[];
type Props = { blocks: Blocks; update: (fn: (previous: Blocks) => Blocks) => void };
function move<T>(items: T[], index: number, step: number) {
  const copy = [...items];
  if (index + step < 0 || index + step >= items.length) return items;
  copy.splice(index + step, 0, ...copy.splice(index, 1));
  return copy;
}
function Steps({ index, size, onMove }: { index: number; size: number; onMove: (step: number) => void }) {
  return (
    <>
      <button type="button" aria-label="Subir posición" disabled={!index} onClick={() => onMove(-1)}>
        ↑
      </button>
      <button
        type="button"
        aria-label="Bajar posición"
        disabled={index === size - 1}
        onClick={() => onMove(1)}
      >
        ↓
      </button>
    </>
  );
}
export function GalleryStudio({ blocks, update }: Props) {
  const config = readGallery(blocks || []);
  const { sources, loading, failed, retry } = useGallerySources();
  const albums = assemble(config, sources);
  const confirm = useConfirmStore((s) => s.confirm);
  const [tabId, setTab] = useState('');
  const [albumId, setAlbum] = useState('');
  const [search, setSearch] = useState('');
  const [url, setUrl] = useState('');
  const [picker, pick] = useState<string | null>(null);
  const tab = config.tabs.find((t) => t.id === tabId) || config.tabs[0];
  const group = albums.filter((a) => a.tab === tab.id);
  const matches = group.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()));
  const album = group.find((a) => a.id === albumId) || matches[0];
  const source = sources.find((a) => a.id === album?.id);
  const ti = config.tabs.indexOf(tab);
  const change = (patch: Partial<Settings>) => update((prev) => [{ ...readGallery(prev || []), ...patch }]);
  const editTab = (fields: Partial<typeof tab>) =>
    change({ tabs: config.tabs.map((t) => (t === tab ? { ...t, ...fields } : t)) });
  const editAlbum = (fields: Settings['overrides'][string]) => {
    if (source)
      change({
        overrides: { ...config.overrides, [album.id]: { ...config.overrides[album.id], ...fields } },
      });
    else change({ manual: config.manual.map((a) => (a.id === album.id ? { ...a, ...fields } : a)) });
  };
  const extras = source ? config.overrides[source.id]?.photos || [] : album?.photos || [];
  const add = (url: string) => {
    const photo = { id: crypto.randomUUID(), url };
    const id = album.id;
    update((prev) => {
      const c = readGallery(prev || []);
      if (source) {
        const patch = c.overrides[id] || {};
        return [
          {
            ...c,
            overrides: { ...c.overrides, [id]: { ...patch, photos: [...(patch.photos || []), photo] } },
          },
        ];
      }
      return [
        { ...c, manual: c.manual.map((a) => (a.id === id ? { ...a, photos: [...a.photos, photo] } : a)) },
      ];
    });
  };
  const editPhoto = (id: string, fields: Partial<Photo>) =>
    editAlbum({ photos: extras.map((p) => (p.id === id ? { ...p, ...fields } : p)) });
  const ask = (message: string) =>
    confirm({
      title: 'Confirmar cambio',
      message,
      confirmText: 'Quitar',
      cancelText: 'Cancelar',
      variant: 'danger',
    });
  return (
    <div className="gallery-studio">
      <h3>Galería de Inicio</h3>
      <p>
        Guarda la sección para publicar los cambios. Ocultar solo quita el contenido de la vista, no lo hace
        privado. La biblioteca de medios conserva los archivos originales.
      </p>
      <label>
        Encabezado breve
        <input value={config.badge} onChange={(e) => change({ badge: e.target.value })} />
      </label>
      <label>
        Pestaña inicial
        <select value={config.initial} onChange={(e) => change({ initial: e.target.value })}>
          {config.tabs.map((t) => (
            <option key={t.id} value={t.id} disabled={t.hidden}>
              {t.name}
            </option>
          ))}
          <option value="all">Todo</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={config.motion} onChange={() => change({ motion: !config.motion })} />{' '}
        Animar tarjetas y fotos
      </label>
      <h3>1. Pestañas</h3>
      <div className="gs-row">
        {config.tabs.map((t) => (
          <button
            type="button"
            key={t.id}
            aria-pressed={tab === t}
            onClick={() => {
              setTab(t.id);
              setSearch('');
              setAlbum('');
            }}
          >
            {t.name || 'Sin nombre'}
            {t.hidden ? ' · oculta' : ''}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const id = crypto.randomUUID();
            change({ tabs: [...config.tabs, { id, name: 'Nueva pestaña', custom: true }] });
            setTab(id);
            setSearch('');
          }}
        >
          + Pestaña
        </button>
      </div>
      <label>
        Nombre de pestaña
        <input maxLength={42} value={tab.name} onChange={(e) => editTab({ name: e.target.value })} />
      </label>
      <div className="gs-row">
        <Steps
          index={ti}
          size={config.tabs.length}
          onMove={(step) => change({ tabs: move(config.tabs, ti, step) })}
        />
        <button type="button" onClick={() => editTab({ hidden: !tab.hidden })}>
          {tab.hidden ? 'Mostrar' : 'Ocultar'} pestaña
        </button>
        {tab.custom && (
          <button
            type="button"
            disabled={!!group.length || loading || failed}
            onClick={async () => {
              if (await ask('¿Quitar esta pestaña vacía?'))
                change({
                  tabs: config.tabs.filter((t) => t !== tab),
                  initial: config.initial === tab.id ? 'all' : config.initial,
                });
            }}
          >
            Eliminar pestaña vacía
          </button>
        )}
      </div>
      <h3>2. Álbumes de {tab.name}</h3>
      {loading && <p>Cargando colecciones…</p>}
      {failed && (
        <button type="button" onClick={retry}>
          Faltan colecciones. Reintentar
        </button>
      )}
      <div className="gs-row">
        <input
          type="search"
          placeholder="Buscar álbum"
          aria-label="Buscar álbum"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setAlbum('');
          }}
        />
        <button
          type="button"
          onClick={() => {
            const id = crypto.randomUUID();
            change({ manual: [...config.manual, { id, name: 'Nuevo álbum', tab: tab.id, photos: [] }] });
            setAlbum(id);
            setSearch('');
          }}
        >
          + Álbum
        </button>
      </div>
      <div className="gs-list">
        {matches.map((a) => (
          <button type="button" key={a.id} aria-pressed={a === album} onClick={() => setAlbum(a.id)}>
            {a.name || 'Sin título'} · {a.photos.length}
            {a.hidden ? ' · oculto' : ''}
          </button>
        ))}
      </div>
      {album && (
        <div key={album.id} className="gs-edit">
          <label>
            Título del álbum
            <input value={album.name} onChange={(e) => editAlbum({ name: e.target.value })} />
          </label>
          <label>
            Descripción
            <textarea
              value={album.description || ''}
              onChange={(e) => editAlbum({ description: e.target.value })}
            />
          </label>
          <label>
            Mover a
            <select
              value={album.tab}
              onChange={(e) => {
                editAlbum({ tab: e.target.value });
                setTab(e.target.value);
                setAlbum(album.id);
                setSearch('');
              }}
            >
              {config.tabs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="gs-row">
            <Steps
              index={group.indexOf(album)}
              size={group.length}
              onMove={(step) => {
                const ids = move(group, group.indexOf(album), step).map((a) => a.id);
                change({ order: albums.map((a) => (a.tab === tab.id ? ids.shift()! : a.id)) });
                setAlbum(album.id);
              }}
            />
            <button type="button" onClick={() => editAlbum({ hidden: !album.hidden })}>
              {album.hidden ? 'Mostrar' : 'Ocultar'} álbum
            </button>
            {!source && (
              <button
                type="button"
                onClick={async () => {
                  if (await ask('¿Eliminar «' + album.name + '» y sus fotos de Inicio?'))
                    change({ manual: config.manual.filter((a) => a.id !== album.id) });
                }}
              >
                Eliminar álbum
              </button>
            )}
          </div>
          {source && (
            <p>
              Vinculado a {album.slug ? 'Ministerios' : 'Eventos'}. Ocultarlo aquí mantiene intacta la ficha
              original. Puedes añadir fotos propias y elegir otra portada.
            </p>
          )}
          <h3>3. Fotografías</h3>
          <div className="gs-row">
            <MediaUploader
              folder="galeria"
              allowedFormats={['jpg', 'jpeg', 'png', 'webp']}
              multiple
              label="Subir fotos"
              onUploadSuccess={add}
            />
            <button type="button" onClick={() => pick('')}>
              Buscar imagen
            </button>
          </div>
          <div className="gs-row">
            <input
              type="url"
              aria-label="URL de imagen"
              value={url}
              placeholder="https://… o /images/…"
              onChange={(e) => setUrl(e.target.value)}
            />
            <button
              type="button"
              disabled={
                !/^(https:\/\/[^\s/]+\/|\/images\/)\S+$/i.test(url.trim()) ||
                album.photos.some((p) => p.url === url.trim())
              }
              onClick={() => {
                add(url.trim());
                setUrl('');
              }}
            >
              Añadir por URL
            </button>
          </div>
          {!album.photos.length && <p>Este álbum se mostrará cuando tenga fotos.</p>}
          {extras.map((p, i) => (
            <div key={p.id} className="gs-photo">
              <img src={p.url} alt={p.alt || ''} loading="lazy" />
              <div>
                <label>
                  Pie de foto
                  <input
                    value={p.caption || ''}
                    onChange={(e) => editPhoto(p.id, { caption: e.target.value })}
                  />
                </label>
                <label>
                  Texto alternativo
                  <input value={p.alt || ''} onChange={(e) => editPhoto(p.id, { alt: e.target.value })} />
                </label>
              </div>
              <div className="gs-row">
                <Steps
                  index={i}
                  size={extras.length}
                  onMove={(step) => editAlbum({ photos: move(extras, i, step) })}
                />
                <button type="button" onClick={() => pick(p.id)}>
                  Cambiar
                </button>
                <button
                  type="button"
                  aria-pressed={album.photos[0]?.id === p.id}
                  onClick={() => editAlbum({ cover: p.id })}
                >
                  Portada
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (await ask('¿Quitar esta foto del álbum?'))
                      editAlbum({ photos: extras.filter((item) => item.id !== p.id) });
                  }}
                >
                  Quitar foto
                </button>
              </div>
            </div>
          ))}
          {source?.photos.map((p) => {
            const excluded = config.overrides[album.id]?.excluded || [];
            const meta = config.overrides[album.id]?.metadata || {};
            const details = { ...p, ...meta[p.id] };
            return (
              <div key={p.id} className="gs-photo">
                <img src={p.url} alt={p.alt || ''} loading="lazy" />
                <div>
                  <label>
                    Pie de foto
                    <input
                      value={details.caption || ''}
                      onChange={(e) =>
                        editAlbum({
                          metadata: { ...meta, [p.id]: { ...meta[p.id], caption: e.target.value } },
                        })
                      }
                    />
                  </label>
                  <label>
                    Texto alternativo
                    <input
                      value={details.alt || ''}
                      onChange={(e) =>
                        editAlbum({ metadata: { ...meta, [p.id]: { ...meta[p.id], alt: e.target.value } } })
                      }
                    />
                  </label>
                </div>
                <div className="gs-row">
                  <button
                    type="button"
                    disabled={excluded.includes(p.id)}
                    aria-pressed={album.photos[0]?.id === p.id}
                    onClick={() => editAlbum({ cover: p.id })}
                  >
                    Portada
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editAlbum({
                        excluded: excluded.includes(p.id)
                          ? excluded.filter((id) => id !== p.id)
                          : [...excluded, p.id],
                      })
                    }
                  >
                    {excluded.includes(p.id) ? 'Restaurar' : 'Quitar de Inicio'}
                  </button>
                </div>
              </div>
            );
          })}
          {picker !== null && (
            <MediaSearchModal
              isOpen
              onClose={() => pick(null)}
              allowedTypes={['image']}
              title="Seleccionar fotografía"
              onSelect={(url) => {
                if (picker) editPhoto(picker, { url });
                else add(url);
                pick(null);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
