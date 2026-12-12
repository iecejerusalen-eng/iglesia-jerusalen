import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Adapted from React Bits Shiny Text by David Haz.
 * https://reactbits.dev/text-animations/shiny-text
 * License: ReactBits.LICENSE.md (MIT + Commons Clause).
 * The background-clip technique is retained, with a single finite sweep so
 * the scripture remains comfortable to read without continuous motion.
 */
export function VerseReactBitsShinyText({ children }: { children: ReactNode }) {
  const text = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = text.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.dataset.visible = 'true';
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <span ref={text} className="verse-shiny-text">{children}</span>;
}
