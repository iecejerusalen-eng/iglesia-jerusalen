import type { RefObject } from 'react';

export function WalkHUD({ uiRoot }: { uiRoot: RefObject<HTMLDivElement | null> }) {
  return <>
      <div id="walk-touch" hidden>
        <div id="walk-joystick" aria-label="Control táctil de movimiento"><span /></div>
      </div>
      <div id="walk-look" aria-hidden="true" />
      <section id="walk-panel" hidden aria-label="Controles de caminata">
        <div className="church-walk-buttons">
          <strong id="walk-status" role="status">Caminata</strong>
          <button id="walk-door" hidden>Abrir puerta</button>
          <button id="walk-crouch" aria-pressed="false">Agacharse</button>
          <button id="walk-reset">Reiniciar</button>
          <button id="walk-exit">Salir de caminata</button>
        </div>
        <p className="church-walk-desktop-help">WASD o flechas para caminar · arrastra o usa IJKL para mirar · C para agacharte · E para abrir o cerrar puertas · Shift para acelerar.</p>
        <p className="church-walk-touch-help">Usa el círculo para avanzar y arrastra la escena para mirar.</p>
        <details id="walk-locations">
          <summary>Zonas y guías</summary>
          <nav aria-label="Accesos directos">
            {['Nave', 'Altar', 'Balcón', 'Sonido', 'Terraza'].map((name, index) =>
              <button type="button" key={name} onClick={() => {
                const select = uiRoot.current?.querySelector<HTMLSelectElement>('#walk-zone');
                if (!select) return;
                select.selectedIndex = [0, 1, 4, 5, 7][index];
                uiRoot.current?.querySelector<HTMLButtonElement>('#walk-go')?.click();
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
  </>;
}
