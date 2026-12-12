import { motion, useReducedMotion } from 'framer-motion';

/**
 * Word-by-word focus reveal adapted from React Bits BlurText.
 * Copyright (c) 2026 David Haz. MIT + Commons Clause; see ReactBits.LICENSE.md.
 * https://github.com/DavidHDev/react-bits
 */
export function JourneyFocusText({ text }: { text: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <span>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, index) => (
          <motion.span
            key={`${word}-${index}`}
            className="inline-block"
            initial={false}
            whileInView={reduceMotion ? undefined : { opacity: [0.45, 1], filter: ['blur(6px)', 'blur(0px)'], y: [12, 0] }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.65, delay: index * 0.09, ease: 'easeOut' }}
          >
            {word}{index < text.split(' ').length - 1 ? '\u00a0' : ''}
          </motion.span>
        ))}
      </span>
    </span>
  );
}
