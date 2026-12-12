/*
 * MIT License — Copyright (c) Magic UI
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
 * of the Software, and to permit persons to whom the Software is furnished to do
 * so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { motion, useSpring } from 'framer-motion';
import { useEffect, useRef } from 'react';
import './homePointer.css';

// Adapted from Magic UI Smooth Cursor, original concept by @Code_Parth:
// https://magicui.design/docs/components/smooth-cursor
const spring = { damping: 45, stiffness: 400, mass: 1, restDelta: 0.001 };
const nativeTargets = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), canvas, iframe, [data-native-cursor]';

export function HomePointerGlow() {
  const cursor = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const haloX = useSpring(0, { damping: 28, stiffness: 220, mass: 0.7 });
  const haloY = useSpring(0, { damping: 28, stiffness: 220, mass: 0.7 });
  const rotation = useSpring(0, { ...spring, damping: 60, stiffness: 300 });
  const scale = useSpring(1, { ...spring, stiffness: 500, damping: 35 });

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let initialized = false;
    let lastX = 0, lastY = 0, lastTime = 0, previousAngle = 0, accumulatedRotation = 0;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    let latest: PointerEvent | null = null;
    const state = (key: string, value: string) => {
      for (const element of [cursor.current, halo.current]) {
        if (element && element.dataset[key] !== value) element.dataset[key] = value;
      }
    };
    const hide = () => {
      document.documentElement.classList.remove('home-custom-cursor');
      state('visible', 'false');
      state('pressed', 'false');
      initialized = false;
      latest = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (timeout) clearTimeout(timeout);
      scale.set(1);
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') { hide(); return; }
      const target = document.elementFromPoint(event.clientX, event.clientY);
      if (target?.closest(nativeTargets)) { hide(); return; }
      const now = performance.now();
      if (!initialized) {
        x.jump(event.clientX); y.jump(event.clientY);
        haloX.jump(event.clientX); haloY.jump(event.clientY);
        rotation.jump(0); previousAngle = 0; accumulatedRotation = 0;
        lastX = event.clientX; lastY = event.clientY; lastTime = now;
        initialized = true;
      } else {
        const dx = event.clientX - lastX, dy = event.clientY - lastY;
        const elapsed = Math.max(now - lastTime, 1);
        if (Math.hypot(dx, dy) / elapsed > 0.1) {
          const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          let difference = angle - previousAngle;
          if (difference > 180) difference -= 360;
          if (difference < -180) difference += 360;
          accumulatedRotation += difference;
          rotation.set(accumulatedRotation); previousAngle = angle;
          scale.set(0.95);
          if (timeout) clearTimeout(timeout);
          timeout = setTimeout(() => scale.set(1), 150);
        }
        lastX = event.clientX; lastY = event.clientY; lastTime = now;
      }
      x.set(event.clientX); y.set(event.clientY);
      haloX.set(event.clientX); haloY.set(event.clientY);
      const interactive = target?.closest('a[href], button:not(:disabled), summary, [role="button"], [role="link"]');
      state('visible', 'true');
      state('interactive', String(Boolean(interactive && interactive.getAttribute('aria-disabled') !== 'true')));
      if (!document.documentElement.classList.contains('home-custom-cursor')) document.documentElement.classList.add('home-custom-cursor');
    };
    const schedule = () => {
      if (latest && !frame) frame = requestAnimationFrame(() => {
        frame = 0;
        if (latest) move(latest);
      });
    };
    const track = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') { hide(); return; }
      latest = event;
      schedule();
    };
    const press = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && initialized && event.button === 0) state('pressed', 'true');
    };
    const release = () => state('pressed', 'false');
    const key = (event: KeyboardEvent) => { if (event.key === 'Tab') hide(); };
    const visibility = () => { if (document.hidden) hide(); };
    const sync = () => {
      hide();
      window.removeEventListener('pointermove', track);
      if (media.matches) window.addEventListener('pointermove', track, { passive: true });
    };
    sync();
    media.addEventListener('change', sync);
    window.addEventListener('blur', hide);
    window.addEventListener('pointerover', track, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });
    window.addEventListener('pointercancel', hide, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('keydown', key);
    document.addEventListener('pointerleave', hide);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      hide();
      media.removeEventListener('change', sync);
      window.removeEventListener('pointermove', track);
      window.removeEventListener('blur', hide);
      window.removeEventListener('pointerover', track);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', hide);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('keydown', key);
      document.removeEventListener('pointerleave', hide);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [x, y, haloX, haloY, rotation, scale]);

  return <>
    <motion.div ref={halo} className="home-pointer-halo" data-visible="false" aria-hidden="true" style={{ x: haloX, y: haloY }}><span /></motion.div>
    <motion.div ref={cursor} className="home-pointer-tip" data-visible="false" aria-hidden="true"
    style={{ x, y, rotate: rotation, scale }}>
    <span className="home-pointer-glyph">
    <svg width="25" height="27" viewBox="0 0 50 54" fill="none" aria-hidden="true">
      <path d="M42.6817 41.1495 27.5103 6.79925c-.7834-1.77368-3.3017-1.77367-4.1176 0L7.59814 41.1495c-.83981 1.8264.92898 3.7407 2.81436 3.0459l13.9632-5.1458c.5072-.1869 1.0626-.1869 1.5663 0l13.87 5.1458c1.8728.6947 3.6766-1.2199 2.8697-3.0459Z" fill="#111827" stroke="#fff" strokeWidth="2.25825" strokeLinejoin="round" />
    </svg>
    </span>
  </motion.div></>;
}
