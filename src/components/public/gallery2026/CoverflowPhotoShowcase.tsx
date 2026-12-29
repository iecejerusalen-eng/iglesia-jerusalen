// Adaptado desde el patrón Coverflow Drag de OriginKit (D:\COMPONENTES\ORIGINKIT\componentes\funcionales\coverflow-drag.tsx)
// Basado en Coverflow Drag de useLayouts (licencia MIT), personalizado para la identidad visual de Iglesia Jerusalén.

import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowUpRight, Images } from 'lucide-react';
import type { ChurchPhotoCategory2026 } from '../../../data/churchPhotos2026';

interface CoverflowPhotoShowcaseProps {
  categories: ChurchPhotoCategory2026[];
  onSelectCategory?: (slug: string) => void;
  activeSlug?: string;
}

const SPRING = { type: 'spring' as const, bounce: 0.26, duration: 0.5 };

function CoverflowCard({
  category,
  index,
  total,
  progress,
  stepPx,
  isCenter,
  isActiveFilter,
  reduceMotion,
  onSelect,
}: {
  category: ChurchPhotoCategory2026;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stepPx: number;
  isCenter: boolean;
  isActiveFilter: boolean;
  reduceMotion: boolean;
  onSelect: () => void;
}) {
  const offset = useTransform(progress, (current) => {
    let diff = index - current;
    const half = total / 2;
    while (diff > half) diff -= total;
    while (diff < -half) diff += total;
    return diff;
  });

  const x = useTransform(offset, (d) => d * stepPx);
  const y = useTransform(offset, (d) => Math.abs(d) * 14);
  const scale = useTransform(offset, (d) => Math.max(0.62, 1 - Math.abs(d) * 0.14));
  const rotateY = useTransform(offset, (d) => (reduceMotion ? 0 : Math.max(-36, Math.min(36, -d * 18))));
  const opacity = useTransform(offset, (d) => {
    const abs = Math.abs(d);
    if (abs > 3.4) return 0;
    return Math.max(0.32, 1 - abs * 0.24);
  });
  const zIndex = useTransform(offset, (d) => Math.round(50 - Math.abs(d) * 10));

  return (
    <motion.div
      style={{
        x,
        y,
        scale,
        rotateY,
        opacity,
        zIndex,
        transformPerspective: 1100,
      }}
      className="absolute left-1/2 top-1/2 -ml-[130px] -mt-[168px] w-[260px] select-none sm:-ml-[155px] sm:-mt-[190px] sm:w-[310px]"
    >
      <button
        type="button"
        onClick={onSelect}
        aria-label={isCenter ? `Explorar colección ${category.label}` : `Traer al frente ${category.label}`}
        aria-current={isCenter ? 'true' : undefined}
        className={`gallery-card-glare group relative block aspect-[4/5] w-full overflow-hidden rounded-[2rem] border bg-slate-950 text-left shadow-[0_26px_60px_-20px_rgba(15,23,42,0.55)] transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/80 ${
          isCenter || isActiveFilter
            ? 'border-[#C79D3F] ring-2 ring-[#C79D3F]/60'
            : 'border-white/25 hover:border-white/60'
        }`}
      >
        <img
          src={category.coverUrl}
          alt={`${category.label} — Iglesia Jerusalén ${category.dateLabel}`}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover object-[50%_28%] transition-transform duration-700 motion-safe:group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07132f]/95 via-[#07132f]/25 to-transparent"
        />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4">
          <span className="rounded-md border border-white/15 bg-slate-950/65 px-2.5 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-md">
            {category.dateLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#1E3A8A]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <Images size={12} aria-hidden="true" />
            {category.count}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="font-serif text-xl font-black leading-tight sm:text-2xl">
            {category.shortLabel}
          </p>
          <p className="mt-1 line-clamp-1 text-xs text-white/75">{category.label}</p>
          {isCenter && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#C79D3F] px-3.5 py-1.5 text-[11px] font-black text-slate-950 shadow-lg">
              Ver fotos
              <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          )}
        </div>
      </button>
    </motion.div>
  );
}

export default function CoverflowPhotoShowcase({
  categories,
  onSelectCategory,
  activeSlug,
}: CoverflowPhotoShowcaseProps) {
  const total = categories.length;
  const reduceMotion = Boolean(useReducedMotion());
  const progress = useMotionValue(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stepPx, setStepPx] = useState(175);
  const draggedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateWidth = () => {
      const width = containerRef.current?.clientWidth ?? 900;
      if (width < 520) setStepPx(108);
      else if (width < 820) setStepPx(148);
      else setStepPx(188);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const normalizeIndex = (value: number) => ((Math.round(value) % total) + total) % total;

  const snapTo = (target: number) => {
    if (total === 0) return;
    const normalized = normalizeIndex(target);
    setActiveIndex(normalized);
    if (reduceMotion) {
      progress.set(target);
      return;
    }
    animate(progress, target, SPRING);
  };

  const stepBy = (delta: number) => {
    snapTo(Math.round(progress.get()) + delta);
  };

  const bringToFront = (targetIndex: number) => {
    if (draggedRef.current) return;
    const current = progress.get();
    let diff = targetIndex - normalizeIndex(current);
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    if (diff === 0) {
      onSelectCategory?.(categories[targetIndex].slug);
      return;
    }
    snapTo(Math.round(current) + diff);
  };

  const handlePanStart = () => {
    draggedRef.current = false;
  };

  const handlePan = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 8) draggedRef.current = true;
    progress.set(progress.get() - info.delta.x / (stepPx * 1.15));
  };

  const handlePanEnd = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    const projected = progress.get() - info.velocity.x / 1200;
    snapTo(Math.round(projected));
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 80);
  };

  if (total === 0) return null;
  const activeCategory = categories[activeIndex];

  return (
    <section
      aria-labelledby="coverflow-showcase-title"
      className="relative overflow-hidden rounded-[2.25rem] border border-white/70 bg-white/70 px-4 py-10 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 sm:px-8 sm:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 h-64 bg-[radial-gradient(circle_at_top_left,rgba(30,58,138,0.16),transparent_42%),radial-gradient(circle_at_top_right,rgba(199,157,63,0.18),transparent_38%)]"
      />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-church-gold-emphasis">
            Coverflow interactivo 3D · Arrastra o usa las flechas
          </p>
          <h2 id="coverflow-showcase-title" className="mt-1 font-serif text-3xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            20 celebraciones en primer plano
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Colección anterior"
            className="grid size-11 place-items-center rounded-full border border-slate-300/80 bg-white/80 text-slate-800 shadow-sm transition hover:border-[#C79D3F] hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-[#C79D3F]"
          >
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="min-w-16 text-center text-xs font-black tabular-nums text-slate-600 dark:text-slate-300"
          >
            {activeIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Siguiente colección"
            className="grid size-11 place-items-center rounded-full border border-slate-300/80 bg-white/80 text-slate-800 shadow-sm transition hover:border-[#C79D3F] hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:border-[#C79D3F]"
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      </div>

      <motion.div
        ref={containerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Colecciones fotográficas 2026"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            stepBy(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            stepBy(1);
          } else if (event.key === 'Enter' && activeCategory) {
            onSelectCategory?.(activeCategory.slug);
          }
        }}
        onPanStart={handlePanStart}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        className="relative mt-6 h-[380px] cursor-grab overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] active:cursor-grabbing sm:h-[430px]"
        style={{ touchAction: 'pan-y' }}
      >
        {categories.map((category, index) => (
          <CoverflowCard
            key={category.slug}
            category={category}
            index={index}
            total={total}
            progress={progress}
            stepPx={stepPx}
            isCenter={index === activeIndex}
            isActiveFilter={activeSlug === category.slug}
            reduceMotion={reduceMotion}
            onSelect={() => bringToFront(index)}
          />
        ))}
      </motion.div>

      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 px-2">
        <div>
          <p className="font-serif text-lg font-bold text-slate-900 dark:text-white">
            {activeCategory.label}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {activeCategory.count} fotografías · {activeCategory.dateLabel}
          </p>
        </div>
        {onSelectCategory && (
          <button
            type="button"
            onClick={() => onSelectCategory(activeCategory.slug)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#1E3A8A] px-5 text-xs font-black text-white shadow-md transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
          >
            Filtrar esta colección
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
