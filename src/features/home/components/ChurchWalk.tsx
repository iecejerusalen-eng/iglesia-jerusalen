import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { Footprints } from 'lucide-react';

type WalkDialogProps = { open: boolean; onOpenChange: (open: boolean) => void };

export function ChurchWalk() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [Dialog, setDialog] = useState<ComponentType<WalkDialogProps> | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const launch = async () => {
    if (loading) return;
    setFailed(false);
    if (Dialog) { setOpen(true); return; }
    setLoading(true);
    try {
      const module = await import('../../../components/church-walk/ChurchWalkDialog');
      setDialog(() => module.default);
      setOpen(true);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const changeOpen = useCallback((next: boolean) => setOpen(next), []);
  useEffect(() => {
    if (!open) return;
    const opener = trigger.current;
    document.documentElement.dataset.churchWalk = 'open';
    document.dispatchEvent(new Event('church-tour'));
    return () => {
      delete document.documentElement.dataset.churchWalk;
      document.dispatchEvent(new Event('church-tour'));
      requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
    };
  }, [open]);

  return <>
    <button ref={trigger} type="button" className="ij-visit" aria-label="Caminar por la iglesia en 3D"
      aria-haspopup="dialog" disabled={loading} onClick={() => void launch()}>
      <Footprints size={18} aria-hidden="true" /> <span>{loading ? 'Cargando…' : failed ? 'Reintentar 3D' : 'Caminar 3D'}</span>
    </button>
    {failed && <span className="sr-only" role="status">No se pudo abrir el recorrido. Intenta de nuevo.</span>}
    {open && Dialog && createPortal(
      <div onKeyDown={event => event.stopPropagation()} onWheel={event => event.stopPropagation()}>
        <Dialog open={open} onOpenChange={changeOpen} />
      </div>, document.body)}
  </>;
}
