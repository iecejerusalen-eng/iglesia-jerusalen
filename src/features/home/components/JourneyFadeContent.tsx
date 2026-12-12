import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Focus reveal adapted from React Bits FadeContent.
 * Copyright (c) 2026 David Haz. MIT + Commons Clause; see ReactBits.LICENSE.md.
 * https://github.com/DavidHDev/react-bits
 */
export function JourneyFadeContent({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="aspect-[16/10] overflow-hidden sm:aspect-[3/2]"
      initial={false}
      whileInView={reduceMotion ? undefined : { scale: [1.045, 1], filter: ['blur(4px)', 'blur(0px)'] }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
