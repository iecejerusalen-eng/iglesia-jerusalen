import type { PointerEvent, ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { cn } from '../../../lib/utils';

/* Adapted from Magic UI (MIT). Preserve D:\COMPONENTES\PROVEEDORES\MAGIC-UI\LICENSE.md. */

export interface MagicCardProps {
  children: ReactNode;
  className?: string;
  gradientSize?: number;
  gradientFrom?: string;
  gradientTo?: string;
  gradientColor?: string;
}

/** Decorative wrapper: keyboard focus and activation remain with consumer links/buttons. */
export function MagicCard({
  children,
  className,
  gradientSize = 180,
  gradientFrom = '#C79D3F',
  gradientTo = '#2563EB',
  gradientColor = 'rgba(30, 58, 138, 0.08)',
}: MagicCardProps) {
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(-gradientSize);
  const mouseY = useMotionValue(-gradientSize);
  const animatedBackground = useMotionTemplate`
    linear-gradient(var(--color-background, white) 0 0) padding-box,
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px,
      ${gradientFrom}, ${gradientTo}, transparent 100%) border-box
  `;
  const animatedGlow = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientColor}, transparent 100%)`;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  return (
    <motion.div
      className={cn(
        'group relative isolate overflow-hidden rounded-[inherit] border border-transparent',
        className
      )}
      onPointerMove={reduceMotion ? undefined : handlePointerMove}
      style={reduceMotion ? {
        background: `linear-gradient(var(--color-background, white) 0 0) padding-box, linear-gradient(135deg, ${gradientFrom}, ${gradientTo}) border-box`,
      } : { background: animatedBackground }}
    >
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-px z-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
          style={{ background: animatedGlow }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
