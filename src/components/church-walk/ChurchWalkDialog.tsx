import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './church-walk.css';
import { WalkHUD } from './WalkHUD';

interface ChurchWalkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function WalkViewer() {
  const ui = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('Preparando el recorrido…');
  useEffect(() => {
    let finished = false;
    let dispose: (() => void) | undefined;
    void import('./walkRuntime.js')
      .then(({ mountWalkViewer }) => {
        if (finished || !ui.current) return;
        dispose = mountWalkViewer(ui.current, setStatus);
      })
      .catch(() => {
        if (!finished) setStatus('El visor 3D no está disponible en este dispositivo.');
      });
    return () => {
      finished = true;
      dispose?.();
    };
  }, []);
  return (
    <div className="church-walk-ui" ref={ui}>
      <div className="church-walk-scene" />
      <div className="church-walk-orbit-toolbar">
        <button id="walk-toggle" type="button" disabled>Caminar por el edificio</button>
        <p role="status">{status}</p>
      </div>
      <WalkHUD uiRoot={ui} />
    </div>
  );
}

export default function ChurchWalkDialog({ open, onOpenChange }: ChurchWalkDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);
  return createPortal(
    <dialog ref={dialog} className="church-walk-dialog" data-expanded={expanded} aria-labelledby={titleId}
      onKeyDown={event => event.stopPropagation()} onWheel={event => event.stopPropagation()}
      onCancel={event => { event.preventDefault(); onOpenChange(false); }}>
      <header className="church-walk-header">
        <div><h2 id={titleId}>Recorrido 3D de la iglesia</h2>
          <p>Explora el modelo arquitectónico en primera persona.</p>
        </div>
        <button type="button" aria-pressed={expanded} onClick={() => setExpanded(value => !value)}>
          {expanded ? 'Reducir' : 'Ampliar'}
        </button>
        <button type="button" className="church-walk-close" onClick={() => onOpenChange(false)} aria-label="Cerrar recorrido">✕</button>
      </header>
      {open && <WalkViewer />}
      <footer className="church-walk-notice">
        Para llegar a las aulas, abre la puerta del patio y la reja derecha. Sigue la guía hasta las oficinas y elige «Oficinas a aulas B3». Las escaleras son una reconstrucción virtual y los peldaños turquesa son ayudas de navegación.
      </footer>
    </dialog>, document.body
  );
}
