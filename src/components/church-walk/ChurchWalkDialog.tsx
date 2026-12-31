import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './church-walk.css';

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
      <div id="walk-touch" hidden>
        <div id="walk-joystick" aria-label="Control táctil de movimiento"><span /></div>
      </div>
      <div id="walk-look" aria-hidden="true" />
      <section id="walk-panel" hidden aria-label="Controles de caminata">
        <div className="church-walk-buttons">
          <strong id="walk-status" role="status">Caminata</strong>
          <button id="walk-door" hidden>Habilitar paso virtual</button>
          <button id="walk-crouch" aria-pressed="false">Agacharse</button>
          <button id="walk-reset">Reiniciar</button>
          <button id="walk-exit">Salir de caminata</button>
        </div>
        <p className="church-walk-desktop-help">WASD o flechas para caminar · arrastra o usa IJKL para mirar · C para agacharte · E para el paso virtual · Shift para acelerar.</p>
        <p className="church-walk-touch-help">Usa el círculo para avanzar y arrastra la escena para mirar.</p>
        <details id="walk-locations">
          <summary>Zonas y guías</summary>
          <nav aria-label="Accesos directos">
            {['Nave', 'Altar', 'Balcón', 'Sonido', 'Terraza'].map((name, index) =>
              <button type="button" key={name} onClick={() => {
                const select = ui.current?.querySelector<HTMLSelectElement>('#walk-zone');
                if (!select) return;
                select.selectedIndex = [0, 1, 4, 5, 7][index];
                ui.current?.querySelector<HTMLButtonElement>('#walk-go')?.click();
              }}>{name}</button>)}
          </nav>
          <p>Acceso directo de inspección a otra zona o planta.</p>
          <div className="church-walk-buttons">
            <select id="walk-zone" aria-label="Zona de destino" />
            <button id="walk-go">Ir a zona</button>
          </div>
          <p>Las guías señalan referencias físicas sin desplazarte automáticamente.</p>
          <div className="church-walk-buttons">
            <button id="walk-guide">Nave a balcón</button>
            <button id="walk-guide-lateral">Nave a oficinas por el patio</button>
            <button id="walk-guide-b3">Oficinas a aulas B3</button>
            <button id="walk-guide-parv">Balcón a salón infantil</button>
            <button id="walk-guide-terrace">Salón a terraza</button>
          </div>
          <label><input id="walk-assist" type="checkbox" defaultChecked /> Ayuda virtual en el desnivel</label>
        </details>
        <div id="walk-guide-info" hidden>
          <span id="walk-guide-arrow" aria-hidden="true">↑</span>
          <span id="walk-guide-text" role="status" />
          <button id="walk-guide-stop">Detener guía</button>
        </div>
      </section>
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
        Modelo de inspección B32. Los pasos virtuales y peldaños turquesa son ayudas de navegación. Para subir a las oficinas, cruza el patio, abre la reja derecha y agáchate bajo el descanso. El recorrido no certifica la geometría construida ni su accesibilidad.
      </footer>
    </dialog>, document.body
  );
}
