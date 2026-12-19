import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MapPin, Pause, Play, X } from 'lucide-react';
import { CHURCH_LOCATION as church } from '../../../components/map/churchLocation';
import type { earthScene } from './earthScene';

export function Milagro() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const locate = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof earthScene>>>(undefined);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [focused, setFocused] = useState(false);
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
    scene.current?.update(visible, focused, paused);
  }, [visible, ready, focused, paused]);
  useEffect(() => {
    if (focused) close.current?.focus({ preventScroll: true });
  }, [focused]);
  function dismiss() {
    setFocused(false);
    requestAnimationFrame(() => locate.current?.focus({ preventScroll: true }));
  }
  return (
    <div
      className="milagro"
      data-ready={ready}
      data-zoom={focused}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && focused) dismiss();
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
          onClick={() => setFocused(true)}
        >
          <MapPin size={24} />
        </button>
      </div>
      <div className="milagro__tools" hidden={focused}>
        <button type="button" ref={locate} onClick={() => setFocused(true)}>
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
      {focused && (
        <div className="milagro__place">
          <button ref={close} type="button" aria-label="Volver al planeta" onClick={dismiss}>
            <X size={18} />
          </button>
          <strong>Iglesia Jerusalén</strong>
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
