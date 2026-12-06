import { useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '../../../lib/utils';

/* Adapted from Magic UI (MIT). Preserve D:\COMPONENTES\PROVEEDORES\MAGIC-UI\LICENSE.md. */

interface MarqueeProps {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: ReactNode;
  vertical?: boolean;
  repeat?: number;
  label?: string;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = true,
  children,
  vertical = false,
  repeat = 4,
  label = 'Contenido destacado',
}: MarqueeProps) {
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const trackCount = reduceMotion ? 1 : Math.max(1, Math.floor(repeat));

  return (
    <div
      className={cn(
        'relative p-2 [--duration:30s] [--gap:1rem]',
        className,
      )}
      role="group"
      aria-label={label}
    >
      {!reduceMotion && (
        <button
          type="button"
          className="absolute right-2 top-2 z-20 rounded-full border border-slate-300 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm outline-offset-2 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 dark:border-white/20 dark:bg-slate-900/95 dark:text-slate-100 dark:hover:bg-slate-800"
          aria-pressed={paused}
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? 'Reanudar movimiento' : 'Pausar movimiento'}
        </button>
      )}
      <div
        className={cn(
        'group flex overflow-hidden [gap:var(--gap)]',
        {
          'flex-row': !vertical,
          'flex-col': vertical,
        },
        )}
      >
      {Array.from({ length: trackCount }).map((_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 ? true : undefined}
          inert={i > 0}
          className={cn('flex shrink-0 justify-around [gap:var(--gap)]', {
            'animate-marquee motion-reduce:animate-none flex-row': !vertical,
            'animate-marquee-vertical motion-reduce:animate-none flex-col': vertical,
            'group-hover:[animation-play-state:paused]': pauseOnHover,
            '[animation-play-state:paused]': paused,
            '[animation-direction:reverse]': reverse,
          })}
        >
          {children}
        </div>
      ))}
      </div>
    </div>
  );
}
