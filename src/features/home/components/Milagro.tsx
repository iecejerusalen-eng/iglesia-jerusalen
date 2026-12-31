import { ChurchTour } from './ChurchTour';
import { ChurchWalk } from './ChurchWalk';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  MapPin,
  Pause,
  Play,
  X,
  Info,
  Globe,
  RotateCcw,
  RotateCw,
  LocateFixed,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { CHURCH_LOCATION as church } from '../../../components/map/churchLocation';
import type { earthScene } from './earthScene';

import type { MapAction } from './milagroMap';

const cameraActions = [
  ['left', 'Girar a la izquierda', RotateCcw],
  ['right', 'Girar a la derecha', RotateCw],
  ['down', 'Vista más vertical', ChevronDown],
  ['up', 'Inclinar hacia el horizonte', ChevronUp],
  ['home', 'Centrar la iglesia', LocateFixed],
] as const;

export function Milagro() {
  const move = useRef<((action: MapAction) => void) | undefined>(undefined);
  const street = useRef<HTMLDivElement>(null);
  const [mapState, setMapState] = useState<'idle' | 'loading' | 'ready' | 'failed' | 'returning'>(
    'idle',
  );
  const [retryCount, setRetryCount] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const locate = useRef<HTMLButtonElement>(null);
  const [placeOpen, setPlaceOpen] = useState(true);
  const info = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof earthScene>>>(undefined);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const focused = mapState !== 'idle';
  const zoom = focused && mapState !== 'returning';
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = canvas.current!;
    const controller = new AbortController();
    let started = false;
    const fallback = () => {
      controller.abort();
      scene.current = undefined;
      if (pin.current) {
        pin.current.hidden = false;
        pin.current.style.removeProperty('left');
        pin.current.style.removeProperty('top');
      }
      setReady(false);
    };
    el.addEventListener('webglcontextlost', fallback, { signal: controller.signal });
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting || started) return;
      started = true;
      if (!el.getContext('webgl2', { alpha: true, antialias: true })) return;
      import('./earthScene')
        .then(async ({ earthScene }) => {
          if (controller.signal.aborted) return;
          const view = await earthScene(el, pin.current!, controller.signal);
          if (view && !controller.signal.aborted) {
            scene.current = view;
            setReady(true);
          }
        })
        .catch(fallback);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      controller.abort();
      scene.current = undefined;
    };
  }, []);
  useEffect(() => {
    scene.current?.update(visible && mapState !== 'ready', zoom, paused);
  }, [visible, ready, zoom, paused, mapState]);
  useEffect(() => {
    if (focused) {
      close.current?.focus({ preventScroll: true });
    }
  }, [focused, retryCount]);
  useEffect(() => {
    if (!focused) return;
    const controller = new AbortController();
    const { signal } = controller;
    function fail() {
      if (signal.aborted) return;
      controller.abort();
      setMapState('failed');
    }
    import('./milagroMap')
      .then(({ mountMap }) => {
        if (!signal.aborted)
          move.current = mountMap(street.current!, signal, () => setMapState('ready'), fail);
      })
      .catch(fail);
    return () => {
      move.current = undefined;
      controller.abort();
    };
  }, [focused, retryCount]);
  useEffect(() => {
    if (mapState !== 'returning') return;
    const timer = window.setTimeout(() => {
      setMapState('idle');
      requestAnimationFrame(() => locate.current?.focus({ preventScroll: true }));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [mapState]);
  function collapsePlace() {
    setPlaceOpen(false);
    requestAnimationFrame(() => info.current?.focus({ preventScroll: true }));
  }
  function dismiss() {
    if (mapState === 'ready' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMapState('returning');
      return;
    }
    setMapState('idle');
    requestAnimationFrame(() => locate.current?.focus({ preventScroll: true }));
  }
  return (
    <div
      className="milagro"
      data-ready={ready}
      data-zoom={zoom}
      data-map={mapState}
      data-paused={paused}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && focused) {
          if (placeOpen) collapsePlace();
          else dismiss();
        }
      }}
    >
      <div className="milagro__orbit">
        <canvas
          ref={canvas}
          aria-label="Tierra en 3D. Usa las flechas izquierda y derecha para girar."
          tabIndex={ready && !focused ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault();
              scene.current?.rotate(e.key === 'ArrowLeft' ? -0.25 : 0.25);
            }
          }}
        />
        <button
          type="button"
          ref={pin}
          disabled={focused}
          className="milagro__pin"
          aria-label="Acercar a Iglesia Jerusalén en Milagro"
          onClick={() => {
            setPlaceOpen(true);
            setMapState('loading');
          }}
        >
          <MapPin size={24} />
        </button>
      </div>
      <div
        className="milagro-street"
        ref={street}
        inert={mapState !== 'ready'}
        aria-label="Mapa de Iglesia Jerusalén en Milagro"
      />
      {mapState === 'ready' && (
        <div className="church-camera" role="group" aria-label="Controles de la vista 3D">
          {cameraActions.map(([action, label, Icon]) => (
            <button
              key={action}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => move.current?.(action)}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
      )}
      <div className="milagro__tools" hidden={focused}>
        <button type="button" ref={locate} onClick={() => { setPlaceOpen(true); setMapState('loading'); }}>
          <MapPin size={17} /> Milagro, Ecuador
        </button>
        {ready && (
          <button
            type="button"
            className="milagro__pause"
            aria-label={paused ? 'Reanudar rotación' : 'Pausar rotación'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
      </div>
      {focused && mapState !== 'returning' && (
        <div className="milagro__map-actions">
          {mapState === 'ready' && <><ChurchTour /><ChurchWalk /></>}
          {!placeOpen && <button ref={info} aria-label="Iglesia Jerusalén" type="button" onClick={() => setPlaceOpen(true)}><Info size={16} /> <span className="ij-info-label">Iglesia Jerusalén</span></button>}
          <button type="button" onClick={dismiss} aria-label="Volver al planeta"><Globe size={16} /> Planeta</button>
        </div>
      )}
      {focused && placeOpen && (
        <div className="milagro__place">
          <button ref={close} type="button" aria-label="Cerrar información" onClick={collapsePlace}>
            <X size={18} />
          </button>
          <strong>Iglesia Jerusalén</strong>
          {mapState === 'ready' && <span className="church-hint">Arrastra para explorar · Usa los controles para girar e inclinar</span>}
          <span className="milagro-status" role="status">
            {mapState === 'loading'
              ? 'Acercándonos a Milagro…'
              : mapState === 'failed'
                ? 'Mapa no disponible en este momento.'
                : ''}
          </span>
          {mapState === 'failed' && (
            <button
              type="button"
              onClick={() => {
                setMapState('loading');
                setRetryCount((count) => count + 1);
              }}
              style={{ float: 'none', margin: '0.5rem 0 0', padding: '0 0.9rem' }}
            >
              Reintentar acercamiento
            </button>
          )}
          <p>{church.address}</p>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${church.coords.lat},${church.coords.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Cómo llegar <ArrowUpRight size={16} />
          </a>
          <a
            className="milagro__credit"
            href="/images/milagro/creditos.txt"
            target="_blank"
            rel="noopener noreferrer"
          >
            Créditos
          </a>
        </div>
      )}
    </div>
  );
}
