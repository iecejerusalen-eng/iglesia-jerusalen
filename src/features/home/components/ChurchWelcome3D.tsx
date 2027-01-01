import { ChurchTour } from './ChurchTour';
import { WalkHUD } from '../../../components/church-walk/WalkHUD';
import { createPortal } from 'react-dom';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Footprints, Maximize2, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { GlobalErrorBoundary } from '../../../components/common/ErrorBoundary';
import './church-welcome-3d.css';

const STORAGE_KEY = 'jerusalen_welcome_3d_seen_v1';
const MOBILE_VIEWPORT_QUERY = '(max-width: 767px)';
type Phase = 'intro' | 'entering' | 'companion' | 'hidden';

function rememberVisit() {
  try { window.localStorage.setItem(STORAGE_KEY, '1'); }
  catch { /* La navegación funciona aunque el almacenamiento esté bloqueado. */ }
}

const ChurchStage = lazy(() => import('./ChurchStage3D'));

export function ChurchWelcome3D({ mobileHost }: { mobileHost?: HTMLElement | null }) {
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.matchMedia(MOBILE_VIEWPORT_QUERY).matches);
  const [phase, setPhase] = useState<Phase>('hidden');
  const [unavailable, setUnavailable] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [autoWalk, setAutoWalk] = useState(false);
  const externalTrigger = useRef<HTMLElement | null>(null);
  const [command, setCommand] = useState<{ id: number; action: 'zoom-in' | 'zoom-out' | 'reset' } | null>(null);
  const commandId = useRef(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);
  const focusFrameRef = useRef(0);
  const markUnavailable = useCallback(() => setUnavailable(true), []);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_VIEWPORT_QUERY);
    const syncViewport = () => {
      setIsMobileViewport(media.matches);
    };

    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  const finish = useCallback(() => {
    rememberVisit();
    setPhase('hidden');
    window.cancelAnimationFrame(focusFrameRef.current);
    focusFrameRef.current = window.requestAnimationFrame(() => { (externalTrigger.current || replayRef.current)?.focus({ preventScroll: true }); externalTrigger.current = null; });
  }, []);

  const enter = useCallback(() => {
    if (phase !== 'intro') return;
    if (unavailable || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    setPhase('entering');
  }, [finish, phase, unavailable]);

  const skip = useCallback(() => {
    rememberVisit();
    setPhase('hidden');
    window.cancelAnimationFrame(focusFrameRef.current);
    focusFrameRef.current = window.requestAnimationFrame(() => { (externalTrigger.current || replayRef.current)?.focus({ preventScroll: true }); externalTrigger.current = null; });
  }, []);

  const start = () => {
    window.cancelAnimationFrame(focusFrameRef.current);
    setUnavailable(false);
    setAutoWalk(false);
    setAutoRotate(true);
    setCommand(null);
    setPhase('intro');
  };

  useEffect(() => {
    const fromMap = (event: Event) => {
      const trigger = (event as CustomEvent<HTMLElement>).detail;
      externalTrigger.current = trigger || null;
      setUnavailable(false);
      setAutoRotate(false);
      setCommand(null);
      setAutoWalk(true);
      setPhase('intro');
    };
    window.addEventListener('church-walk-open', fromMap);
    return () => window.removeEventListener('church-walk-open', fromMap);
  }, []);

  const sendCommand = (action: 'zoom-in' | 'zoom-out' | 'reset') => {
    if (action === 'reset') setAutoRotate(false);
    setCommand({ id: ++commandId.current, action });
  };

  useEffect(() => {
    if (phase !== 'intro' && phase !== 'entering') return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = phase === 'intro' ? window.requestAnimationFrame(() => dialogRef.current?.focus()) : 0;
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [phase]);

  useEffect(() => () => window.cancelAnimationFrame(focusFrameRef.current), []);

  useEffect(() => {
    if (unavailable && phase === 'intro' && !dialogRef.current?.contains(document.activeElement)) {
      dialogRef.current?.focus();
    }
  }, [unavailable, phase]);

  useEffect(() => {
    if (phase !== 'entering') return;
    const timer = window.setTimeout(finish, autoWalk ? 550 : 1100);
    return () => window.clearTimeout(timer);
  }, [phase, finish, autoWalk]);

  useEffect(() => {
    if (phase !== 'intro' && phase !== 'entering') return;
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !dialogRef.current?.matches('.walking')) { event.preventDefault(); skip(); }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [phase, skip]);

  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && event.target === dialogRef.current) { event.preventDefault(); enter(); }
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), select, input, summary, canvas[tabindex="0"]')).filter(element => element.getClientRects().length);
    if (!controls.length) { event.preventDefault(); dialogRef.current.focus(); return; }
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const visible = phase !== 'hidden';
  const overlay = phase === 'intro' || phase === 'entering';
  const churchFallbackImage = (
    <img className="church-welcome__fallback" src="/images/church-welcome-fallback.webp" alt="Fachada de Iglesia Jerusalén" />
  );

  const mobileAction = isMobileViewport && mobileHost && createPortal(
    <button ref={replayRef} type="button" onClick={start} aria-haspopup="dialog"
      className="mx-auto flex min-h-11 items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-5 text-sm font-bold text-blue-900 shadow-sm dark:border-blue-300/30 dark:bg-slate-900 dark:text-blue-100">
      <Maximize2 size={16} aria-hidden="true" /> Ver la iglesia en 3D
    </button>, mobileHost
  );

  return (
    <>
      {visible && (
        <div ref={dialogRef} className="church-welcome__dialog church-walk-ui" data-from-map={autoWalk} onKeyDown={handleKeys} role="dialog" aria-modal="true" aria-label="Bienvenida a Iglesia Jerusalén" tabIndex={-1}>
        <div className={`church-welcome__stage church-welcome__stage--${phase}`}>
          <div className="church-welcome__sky" aria-hidden="true" />
          <div className="church-welcome__cloud church-welcome__cloud--left" aria-hidden="true" />
          <div className="church-welcome__cloud church-welcome__cloud--right" aria-hidden="true" />
          <div className="church-welcome__cloud church-welcome__cloud--high" aria-hidden="true" />
          <div className="church-welcome__ground" aria-hidden="true" />
          {!unavailable ? (
            <GlobalErrorBoundary fallback={churchFallbackImage} onError={markUnavailable}>
              <Suspense fallback={churchFallbackImage}>
                <ChurchStage mode={phase} onUnavailable={markUnavailable} autoRotate={autoRotate} autoWalk={autoWalk} command={command} />
              </Suspense>
            </GlobalErrorBoundary>
          ) : (
            churchFallbackImage
          )}
        </div>
      {overlay && (
        <div
          className={`church-welcome__overlay church-welcome__overlay--${phase}`}
        >
          <p className="sr-only">Arrastra o usa las flechas para girar. Acerca con la rueda, pellizca en pantalla táctil o usa los controles. Pulsa Entrar para ir al inicio. Presiona Escape para omitir la bienvenida.</p>
          {phase === 'intro' && !unavailable && (
            <>
              <div className="church-welcome__tools" role="group" aria-label="Controles del modelo 3D">
                <button type="button" onClick={() => sendCommand('zoom-in')} aria-label="Acercar modelo" title="Acercar"><Plus size={19} aria-hidden="true" /></button>
                <button type="button" onClick={() => sendCommand('zoom-out')} aria-label="Alejar modelo" title="Alejar"><Minus size={19} aria-hidden="true" /></button>
                <span className="church-welcome__tools-divider" aria-hidden="true" />
                <button type="button" onClick={() => setAutoRotate(value => !value)} aria-label={autoRotate ? 'Pausar giro automático' : 'Reanudar giro automático'} title={autoRotate ? 'Pausar giro' : 'Reanudar giro'}>{autoRotate ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}</button>
                <button type="button" onClick={() => sendCommand('reset')} aria-label="Volver a la vista frontal" title="Vista frontal"><RotateCcw size={17} aria-hidden="true" /></button>
              </div>
              <p className="church-welcome__hint"><Maximize2 size={14} aria-hidden="true" /><span className="church-welcome__hint-desktop">Arrastra para girar · Rueda para acercar</span><span className="church-welcome__hint-mobile">Desliza para girar · Pellizca para acercar</span></p>
            </>
          )}
          <div className="ij-entry">
          {phase === 'intro' && <><ChurchTour />{!unavailable && (
            <button id="walk-toggle" type="button" className="ij-visit" disabled aria-label="Caminar por la iglesia en 3D">
              <Footprints size={18} aria-hidden="true" /> <span>Caminar 3D</span>
            </button>
          )}</>}
          <button type="button" className="church-welcome__enter" onClick={enter} disabled={phase === 'entering'}>
            {autoWalk ? 'Volver al mapa' : 'Entrar'} <span aria-hidden="true">↗</span>
          </button>
          </div>
        </div>
      )}
        <WalkHUD uiRoot={dialogRef} />
        </div>
      )}
      {!overlay && mobileAction}
      {!overlay && !isMobileViewport && (
        <button ref={replayRef} className="church-welcome__replay" type="button" onClick={start} aria-label="Volver a ver la bienvenida 3D">
          Ver bienvenida 3D
        </button>
      )}
    </>
  );
}
