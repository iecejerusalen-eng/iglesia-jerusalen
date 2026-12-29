// Adaptado desde el patrón Number Ticker de Magic UI, con soporte de movimiento reducido.

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

interface GalleryNumberTickerProps {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

export default function GalleryNumberTicker({
  value,
  suffix = '',
  duration = 1.2,
  className = '',
}: GalleryNumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => (reduceMotion ? value : 0));

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [duration, inView, reduceMotion, value]);

  const shown = reduceMotion ? value : display;

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {shown.toLocaleString('es-EC')}
      {suffix}
    </span>
  );
}
