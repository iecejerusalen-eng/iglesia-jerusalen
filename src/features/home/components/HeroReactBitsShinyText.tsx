// Adapted from React Bits ShinyText by David Haz.
// Source: https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/TextAnimations/ShinyText
// License: MIT + Commons Clause; see ReactBits.LICENSE.md in this directory.
import { useEffect, useRef, type ReactNode } from 'react';

/** A single light sweep that leaves the text readable before and after animation. */
export function HeroReactBitsShinyText({ children }: { children: ReactNode }) {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const text = textRef.current;
    if (!text || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let start = 0;
    const duration = 2200;

    // React Bits' smooth easing, adapted to one short, view-triggered pass.
    const animate = (now: number) => {
      if (!start) start = now;
      const t = Math.min((now - start) / duration, 1);
      const smooth = 0.5 - Math.cos(Math.PI * t) / 2;
      text.style.setProperty('--hero-shine-position', `${-40 + smooth * 180}%`);
      if (t < 1) frame = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        frame = requestAnimationFrame(animate);
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    observer.observe(text);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={textRef} className="hero-reactbits-shiny">{children}</span>;
}
