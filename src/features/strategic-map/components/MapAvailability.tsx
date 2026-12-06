import { Component, useEffect, useState, type ReactNode } from 'react';

type Callbacks = { onLoad: () => void; onError: () => void; onContextLost: () => void };
type Props = { children: (callbacks: Callbacks) => ReactNode; fallback: ReactNode };

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function MapAvailability({ children, fallback }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [list, setList] = useState(false);
  useEffect(() => {
    if (status !== 'loading' || list) return;
    const timer = window.setTimeout(() => setStatus('error'), 20_000);
    return () => window.clearTimeout(timer);
  }, [attempt, status, list]);
  const retry = () => { setStatus('loading'); setList(false); setAttempt((value) => value + 1); };
  return <>
    {status !== 'error' && <CanvasBoundary key={attempt} onError={() => setStatus('error')}>
      {children({ onLoad: () => { setStatus('ready'); }, onError: () => { if (status !== 'ready') setStatus('error'); }, onContextLost: () => { setStatus('error'); } })}
    </CanvasBoundary>}
    <div className="absolute bottom-5 right-16 z-20 flex gap-2">
      <button type="button" onClick={() => setList((value) => !value)} aria-pressed={list} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 shadow-lg focus-visible:outline-2 focus-visible:outline-blue-600">{list ? 'Volver al mapa' : 'Ver listado'}</button>
    </div>
    {!list && status === 'loading' && <div role="status" className="pointer-events-none absolute inset-x-4 bottom-5 z-20 rounded-xl bg-white/95 p-3 text-center text-sm text-slate-700 shadow">Cargando cartografía… Puedes consultar el listado mientras esperas.</div>}
    {(list || status === 'error') && <section aria-label="Alternativa al mapa" className="absolute inset-0 z-10 overflow-auto bg-slate-50 px-4 pb-32 pt-52 text-slate-900 dark:bg-slate-950 dark:text-white md:px-8">
      {status === 'error' && <div role="alert" className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <h2 className="font-bold">No pudimos dibujar el mapa</h2>
        <p className="mt-1 text-sm">La conexión, la cartografía o la aceleración gráfica no están disponibles. Tus datos siguen accesibles en el listado.</p>
        <button type="button" onClick={retry} className="mt-3 min-h-11 rounded-xl bg-blue-800 px-4 text-sm font-bold text-white">Reintentar mapa</button>
      </div>}
      <h2 className="mb-3 text-lg font-bold">Listado territorial</h2>
      {fallback}
    </section>}
  </>;
}
