import { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { cn } from '../../../lib/utils';

/* Adapted from Magic UI (MIT). Preserve D:\COMPONENTES\PROVEEDORES\MAGIC-UI\LICENSE.md. */

const formatNumber = (value: number, decimalPlaces: number) =>
  new Intl.NumberFormat('es-EC', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(Number(value.toFixed(decimalPlaces)));

export function NumberTicker({
  value,
  direction = 'up',
  delay = 0,
  className,
  decimalPlaces = 0,
}: {
  value: number;
  direction?: 'up' | 'down';
  delay?: number;
  className?: string;
  decimalPlaces?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const motionValue = useMotionValue(direction === 'down' ? value : 0);
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: '0px' });

  useEffect(() => {
    if (reduceMotion) {
      motionValue.set(direction === 'down' ? 0 : value);
      return;
    }
    if (!isInView) return;

    const timer = window.setTimeout(() => {
      motionValue.set(direction === 'down' ? 0 : value);
    }, delay * 1000);
    return () => window.clearTimeout(timer);
  }, [isInView, delay, value, direction, motionValue, reduceMotion]);

  useEffect(() => {
    return springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = formatNumber(latest, decimalPlaces);
      }
    });
  }, [springValue, decimalPlaces]);

  return (
    <span
      className={cn(
        'inline-block tabular-nums tracking-tight text-inherit',
        className
      )}
      role="img"
      aria-label={formatNumber(value, decimalPlaces)}
    >
      <span aria-hidden="true" ref={ref}>{formatNumber(direction === 'down' ? value : 0, decimalPlaces)}</span>
    </span>
  );
}
