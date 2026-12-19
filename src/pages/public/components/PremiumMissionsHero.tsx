import { useEffect, useMemo, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Compass, MapPin, Search, X } from 'lucide-react';
import type { Mission } from '../../../types';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';
import {
  countries,
  origin,
  missionDestination,
  type Destination,
} from '../../../features/missions/atlas';
import { AtlasGlobe } from '../../../features/missions/AtlasGlobe';
import { fetchJoshuaProject, formatMissionNumber } from '../../../features/missions/joshuaProject';
import type { JoshuaRecord } from '../../../features/missions/types';
import './missionAtlas.css';

const pages = new Map<number, Promise<JoshuaRecord[]>>();
function Prayer({ place }: { place: Destination }) {
  const [record, setRecord] = useState<JoshuaRecord>();
  useEffect(() => {
    let live = true;
    const page = place.page!;
    if (!pages.has(page))
      pages.set(
        page,
        fetchJoshuaProject({ resource: 'countries', page, limit: 24 }).then((r) => r.records),
      );
    pages
      .get(page)!
      .then((rows) => {
        if (live) setRecord(rows.find((r) => r.attributes.ISO2 === place.country));
      })
      .catch(() => pages.delete(page));
    return () => {
      live = false;
    };
  }, [place]);
  return (
    <>
      <p>{place.prayer}</p>
      {record && (
        <div className="atlas-facts">
          <span>
            <b>{formatMissionNumber(record.population)}</b>Habitantes
          </span>
          <span>
            <b>{String(record.attributes.CntPeoples ?? '—')}</b>Pueblos
          </span>
          <span>
            <b>{String(record.attributes.CntPrimaryLanguages ?? '—')}</b>Idiomas
          </span>
        </div>
      )}
      <a href="https://joshuaproject.net" target="_blank" rel="noreferrer">
        {record ? 'Estimaciones de Joshua Project' : 'Consultar Joshua Project'}{' '}
        <ArrowUpRight size={15} />
      </a>
    </>
  );
}
function Detail({ place }: { place: Destination }) {
  const m = place.mission;
  return (
    <div className="atlas-detail" key={place.id}>
      <small>{place.region}</small>
      <h2>{place.title}</h2>
      {m ? (
        <>
          <strong>
            {{ active: 'En marcha', paused: 'En pausa', completed: 'Finalizado' }[m.status]}
          </strong>
          {m.image_url && <img src={m.image_url} alt="" loading="lazy" />}
          <p>{m.description}</p>
          {m.start_date && <p>Inicio · {m.start_date.split('-').reverse().join('/')}</p>}
          {!!m.goal_amount && m.goal_amount > 0 && (
            <p>
              Recaudado · USD {m.current_amount || 0} de {m.goal_amount}
            </p>
          )}
          {!place.coords && <p>Sin punto publicado en el mapa.</p>}
        </>
      ) : place.country ? (
        <Prayer key={place.id} place={place} />
      ) : (
        <>
          <p>{CHURCH_LOCATION.address}</p>
          <Link to="/visita">
            Planifica tu visita <ArrowUpRight size={16} />
          </Link>
        </>
      )}
    </div>
  );
}
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function PremiumMissionsHero({
  missions,
  loading,
  error,
}: {
  missions: Mission[];
  loading: boolean;
  error: string | null;
}) {
  const [mode, setMode] = useState<'world' | 'church'>();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Destination>();
  const [back, setBack] = useState<string>();
  const panel = useRef<HTMLDivElement>(null);
  const church = mode === 'church' || (!mode && missions.length > 0);
  const list = useMemo(
    () => (church ? [...missions.map(missionDestination), origin] : countries),
    [church, missions],
  );
  const places = useMemo(
    () =>
      list.filter((p) =>
        normalize(
          [p.title, p.region, p.mission?.description, p.mission?.city, p.country].join(' '),
        ).includes(normalize(query)),
      ),
    [list, query],
  );
  const index = places.findIndex((p) => p.id === selected?.id);
  function select(p?: Destination) {
    if (!mode) setMode(church ? 'church' : 'world');
    setBack(selected?.id);
    setSelected(p);
  }
  useEffect(() => {
    const target = selected
      ? panel.current?.querySelector<HTMLButtonElement>('.atlas-back')
      : back
        ? Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('.atlas-row') || []).find(
            (b) => b.dataset.id === back,
          )
        : null;
    target?.focus({ preventScroll: true });
    if (target && !selected) target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    if (
      selected &&
      matchMedia('(max-width: 800px)').matches &&
      panel.current!.getBoundingClientRect().bottom > innerHeight
    )
      panel.current?.scrollIntoView({
        block: 'end',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
  }, [selected, back]);
  return (
    <section
      id="missions_hero"
      className="atlas"
      aria-label="Explorador de misiones"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && selected) select();
      }}
    >
      <AtlasGlobe places={places} selected={selected} select={select} />
      <div className="atlas-panel" ref={panel}>
        <div className="atlas-kicker">
          <Compass size={17} /> Iglesia Jerusalén
        </div>
        <h1>Misiones</h1>
        <div className="atlas-tabs">
          {(['world', 'church'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={church === (tab === 'church')}
              onClick={() => {
                setMode(tab);
                setSelected(undefined);
                setBack(undefined);
                setQuery('');
              }}
            >
              {tab === 'world' ? 'Países para orar' : 'Nuestra iglesia'}
            </button>
          ))}
        </div>
        {selected ? (
          <div className="atlas-selected">
            <div className="atlas-nav">
              <button type="button" className="atlas-back" onClick={() => select()}>
                <X size={16} />
                Cerrar ficha
              </button>
              {places.length > 1 && (
                <>
                  <span>
                    {index + 1} / {places.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Anterior"
                    onClick={() => select(places[(index + places.length - 1) % places.length])}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Siguiente"
                    onClick={() => select(places[(index + 1) % places.length])}
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
            <Detail key={selected.id} place={selected} />
          </div>
        ) : (
          <>
            <p>
              {church
                ? loading
                  ? 'Cargando proyectos…'
                  : error ||
                    (missions.length
                      ? 'Conoce nuestros proyectos y su avance.'
                      : 'Nuestra sede en Milagro. Aún no hay proyectos publicados.')
                : 'Elige un país para conocer sus pueblos y orar por ellos.'}
            </p>
            {list.length > 1 && (
              <label className="atlas-search">
                <Search size={17} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Buscar destinos"
                  placeholder={church ? 'Buscar proyecto o ciudad' : 'Buscar país o región'}
                />
              </label>
            )}
            <div className="atlas-list">
              {places.map((p) => (
                <button
                  data-id={p.id}
                  key={p.id}
                  className="atlas-row"
                  type="button"
                  onClick={() => select(p)}
                >
                  <span>{p.country || <MapPin size={17} />}</span>
                  <span>
                    {p.title}
                    <small>{p.region}</small>
                  </span>
                  <ChevronRight size={17} />
                </button>
              ))}
              {!places.length && (
                <button className="atlas-reset" type="button" onClick={() => setQuery('')}>
                  Sin resultados · Limpiar búsqueda
                </button>
              )}
            </div>
          </>
        )}
        <div className="atlas-footer">
          <Link to="/donaciones">
            Apoyar misiones <ArrowUpRight size={15} />
          </Link>
          <a href="/images/milagro/creditos.txt" target="_blank" rel="noreferrer">
            Créditos
          </a>
        </div>
      </div>
    </section>
  );
}
