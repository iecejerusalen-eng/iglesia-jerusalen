import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { earthScene } from '../home/components/earthScene';
import type { Destination } from './atlas';
import '../home/components/donationsSection.css';

export function AtlasGlobe({
  places,
  selected,
  select,
}: {
  places: Destination[];
  selected?: Destination;
  select: (place?: Destination) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof earthScene>>>(undefined);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    observer.observe(el);
    function fallback() {
      controller.abort();
      scene.current = undefined;
      setReady(false);
    }
    el.addEventListener('webglcontextlost', fallback, { signal: controller.signal });
    if (el.getContext('webgl2', { alpha: true, antialias: true })) {
      import('../home/components/earthScene')
        .then(async ({ earthScene }) => {
          if (controller.signal.aborted) return;
          const view = await earthScene(el, layer.current!, controller.signal, true);
          if (view && !controller.signal.aborted) {
            scene.current = view;
            setReady(true);
          }
        })
        .catch(fallback);
    }
    return () => {
      controller.abort();
      observer.disconnect();
      scene.current = undefined;
    };
  }, []);
  useEffect(() => {
    const nodes = layer.current!.querySelectorAll('button');
    const entries = places.flatMap((place, i) =>
      place.coords ? [{ el: nodes[i], coords: place.coords }] : [],
    );
    scene.current?.plot(entries, selected?.coords);
  }, [places, selected, ready]);
  useEffect(() => {
    scene.current?.update(visible, !!selected?.coords, paused);
  }, [visible, selected, paused, ready]);
  return (
    <div className="milagro atlas-globe" data-ready={ready} data-zoom={!!selected?.coords && ready}>
      <div className="milagro__orbit">
        <canvas
          ref={canvas}
          aria-label="Planeta interactivo. Gira con las flechas izquierda y derecha."
          tabIndex={ready && !selected?.coords ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault();
              scene.current?.rotate(e.key === 'ArrowLeft' ? -0.25 : 0.25);
            }
          }}
        />
        <div ref={layer} hidden={!ready}>
          {places.map((p) => (
            <button
              type="button"
              key={p.id}
              className="atlas-dot"
              hidden
              tabIndex={-1}
              aria-label={'Explorar ' + p.title}
              title={p.title}
              aria-pressed={p.id === selected?.id}
              onClick={() => select(p)}
            />
          ))}
        </div>
      </div>
      <div className="milagro__tools">
        {selected ? (
          <button type="button" onClick={() => select()}>
            <RotateCcw size={16} />
            Volver al mundo
          </button>
        ) : ready ? (
          <button type="button" className="milagro__pause" onClick={() => setPaused(!paused)}>
            {paused ? <Play size={15} /> : <Pause size={15} />} {paused ? 'Reanudar' : 'Pausar giro'}
          </button>
        ) : null}
      </div>
    </div>
  );
}
