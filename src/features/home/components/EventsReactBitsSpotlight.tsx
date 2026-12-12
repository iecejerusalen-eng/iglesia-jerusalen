// Adapted from React Bits SpotlightCard by David Haz.
// https://github.com/DavidHDev/react-bits/blob/main/src/ts-default/Components/SpotlightCard/SpotlightCard.tsx
// MIT + Commons Clause: see ReactBits.LICENSE.md in this directory.
import { useRef, type PointerEvent, type ReactNode } from 'react';
import './EventsReactBitsSpotlight.css';

/** A decorative pointer-following light; card content remains independently accessible. */
export function EventsReactBitsSpotlight({ children }: { children: ReactNode }) {
  const light = useRef<HTMLSpanElement>(null);

  const moveLight = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !light.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    light.current.style.setProperty('--event-light-x', `${event.clientX - rect.left}px`);
    light.current.style.setProperty('--event-light-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div className="events-spotlight" onPointerMove={moveLight}>
      {children}
      <span ref={light} aria-hidden="true" className="events-spotlight__light" />
    </div>
  );
}
