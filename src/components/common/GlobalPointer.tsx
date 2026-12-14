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
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Images, LoaderCircle, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './globalPointer.css';

// Adapted from Magic UI Smooth Cursor, original concept by @Code_Parth:
// https://magicui.design/docs/components/smooth-cursor
const haloSpring = { damping: 30, stiffness: 285, mass: 0.8 };
const nativeTargets = [
  'input', 'textarea', 'select', '[contenteditable]:not([contenteditable="false"])',
  'canvas', 'iframe', 'video[controls]', 'dialog:modal', '[draggable="true"]',
  '.leaflet-container', '.maplibregl-map', '.cursor-grab', '.cursor-grabbing',
  '.cursor-col-resize', '.cursor-row-resize', '.cursor-move', '.cursor-text', '[data-native-cursor]',
].join(', ');
const busyTargets = '[aria-busy="true"], [data-cursor-busy="true"]';
const videoTargets = 'video, a[href*="youtube.com/watch?"], a[href*="youtu.be/"], a[href*="youtube.com/shorts/"]';

export function GlobalPointer() {
  const cursor = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const haloX = useSpring(x, haloSpring);
  const haloY = useSpring(y, haloSpring);
  const scrollStretch = useSpring(0, { damping: 24, stiffness: 260 });
  const pointerGap = useTransform(() => Math.min(1, Math.hypot(x.get() - haloX.get(), y.get() - haloY.get()) / 36));
  const haloShape = useTransform(() => {
    const deltaX = x.get() - haloX.get();
    const deltaY = y.get() - haloY.get();
    const pointerStretch = Math.min(Math.hypot(deltaX, deltaY) / 160, .55);
    const verticalStretch = scrollStretch.get();
    const stretch = Math.max(pointerStretch, verticalStretch);
    const angle = verticalStretch >= pointerStretch ? Math.PI / 2 : Math.atan2(deltaY, deltaX);

    return `rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch * .38}) rotate(${-angle}rad)`;
  });

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
    let initialized = false;
    let frame = 0;
    let scrollTimeout: number | undefined;
    const scrollPositions = new WeakMap<Element, number>();
    let pageScrollTop = window.scrollY;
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
      window.clearTimeout(scrollTimeout);
      scrollStretch.jump(0);
      initialized = false;
      latest = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') { hide(); return; }
      const target = document.elementFromPoint(event.clientX, event.clientY);
      if (!target || document.fullscreenElement || target.closest(nativeTargets)) { hide(); return; }
      x.set(event.clientX);
      y.set(event.clientY);
      if (!initialized) {
        haloX.jump(event.clientX);
        haloY.jump(event.clientY);
        initialized = true;
      }
      const interactive = target.closest('a[href], button:not(:disabled), summary, [role="button"], [role="link"]');
      const enabled = interactive && !interactive.matches('[aria-disabled="true"]');
      const mediaTarget = target.closest('[data-cursor-media]');
      const mediaMode = mediaTarget?.getAttribute('data-cursor-media');
      let mode = 'default';
      if (target.closest(busyTargets)) mode = 'waiting';
      else if (mediaMode === 'photo' || mediaMode === 'video') mode = mediaMode;
      else if (target.closest(videoTargets)) mode = 'video';
      else if (enabled) mode = interactive.matches('a[href], [role="link"]') ? 'link' : 'button';
      else if (target.closest('img[alt]:not([alt=""]), [role="img"]')) mode = 'image';
      state('mode', mode);
      state('visible', 'true');
      state('interactive', String(Boolean(enabled)));
      if (!document.documentElement.classList.contains('home-custom-cursor')) document.documentElement.classList.add('home-custom-cursor');
    };
    const schedule = () => {
      if (latest && !frame) frame = requestAnimationFrame(() => {
        frame = 0;
        if (latest) move(latest);
      });
    };
    const scroll = (event: Event) => {
      const scroller = event.target instanceof Element ? event.target : null;
      const currentTop = scroller ? scroller.scrollTop : window.scrollY;
      const previousTop = scroller ? scrollPositions.get(scroller) : pageScrollTop;
      if (scroller) scrollPositions.set(scroller, currentTop);
      else pageScrollTop = currentTop;

      if (initialized && currentTop !== previousTop) {
        const distance = previousTop === undefined ? 18 : Math.abs(currentTop - previousTop);
        scrollStretch.set(Math.max(scrollStretch.get(), Math.min(.65, .26 + distance / 120)));
        window.clearTimeout(scrollTimeout);
        scrollTimeout = window.setTimeout(() => scrollStretch.set(0), 85);
      }
      schedule();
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
    const contentChanges = new MutationObserver(schedule);
    const sync = () => {
      contentChanges.disconnect();
      hide();
      window.removeEventListener('pointermove', track);
      if (media.matches) {
        window.addEventListener('pointermove', track, { passive: true });
        contentChanges.observe(document.body, { subtree: true, childList: true, attributeFilter: ['aria-busy', 'data-cursor-busy'] });
      }
    };
    sync();
    media.addEventListener('change', sync);
    window.addEventListener('blur', hide);
    window.addEventListener('pointerover', track, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });
    window.addEventListener('pointercancel', hide, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true, capture: true });
    window.addEventListener('keydown', key);
    document.addEventListener('pointerleave', hide);
    document.addEventListener('fullscreenchange', hide);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      hide();
      contentChanges.disconnect();
      media.removeEventListener('change', sync);
      window.removeEventListener('pointermove', track);
      window.removeEventListener('blur', hide);
      window.removeEventListener('pointerover', track);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', hide);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('keydown', key);
      document.removeEventListener('pointerleave', hide);
      document.removeEventListener('fullscreenchange', hide);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [x, y, haloX, haloY, scrollStretch]);

  return createPortal(<>
    <motion.div ref={halo} className="home-pointer-halo" data-visible="false" aria-hidden="true" style={{ x: haloX, y: haloY }}>
      <span className="home-pointer-ring">
        <motion.span className="home-pointer-shape" style={{ transform: haloShape }} />
        <Images className="home-pointer-icon home-pointer-icon-photos" size={17} />
        <Play className="home-pointer-icon home-pointer-icon-play" size={17} fill="currentColor" />
        <ArrowUpRight className="home-pointer-icon home-pointer-icon-link" size={16} />
        <LoaderCircle className="home-pointer-icon home-pointer-icon-waiting" size={19} />
      </span>
    </motion.div>
    <motion.div ref={cursor} className="home-pointer-tip" data-visible="false" aria-hidden="true" style={{ x, y, ...{ '--pointer-gap': pointerGap } }}>
      <span />
    </motion.div>
  </>, document.body);
}






