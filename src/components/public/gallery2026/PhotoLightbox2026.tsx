import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Share2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ChurchPhoto2026 } from '../../../data/churchPhotos2026';

interface PhotoLightbox2026Props {
  photos: ChurchPhoto2026[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export default function PhotoLightbox2026({
  photos,
  activeIndex,
  onClose,
  onNavigate,
}: PhotoLightbox2026Props) {
  const reduceMotion = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const current = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setZoomed(false);
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setZoomed(false);
        onNavigate((activeIndex + 1) % photos.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
      previousFocusRef.current?.focus();
    };
  }, [activeIndex, isOpen, onClose, onNavigate, photos.length]);

  const handleShare = () => {
    if (!current) return;
    const absoluteUrl = `${window.location.origin}/galeria-2026?categoria=${encodeURIComponent(current.categorySlug)}`;
    const text = `${current.title} — Iglesia Jerusalén (${current.dateLabel})`;
    if (navigator.share) {
      void navigator.share({ title: current.title, text, url: absoluteUrl }).catch(() => undefined);
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${absoluteUrl}`)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 backdrop-blur-xl"
        >
          {/* Top toolbar */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white sm:px-6">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-[#C79D3F]/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-amber-200">
                {current.category}
              </span>
              <p className="mt-1 truncate text-xs text-white/70">{current.dateLabel}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span
                aria-live="polite"
                className="hidden rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold tabular-nums text-white sm:inline-block"
              >
                {activeIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                aria-label={zoomed ? 'Alejar imagen' : 'Acercar imagen'}
                aria-pressed={zoomed}
                className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
              >
                {zoomed ? <ZoomOut size={18} aria-hidden="true" /> : <ZoomIn size={18} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Compartir fotografía"
                className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
              >
                <Share2 size={18} aria-hidden="true" />
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Cerrar visor"
                className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Image viewport */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Cerrar visor al tocar el fondo"
              onClick={onClose}
              className="absolute inset-0 cursor-default"
            />
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                onNavigate((activeIndex - 1 + photos.length) % photos.length);
              }}
              aria-label="Fotografía anterior"
              className="absolute left-3 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:border-[#C79D3F] hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] sm:left-6"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>

            <motion.img
              key={current.id}
              src={current.url}
              alt={current.alt}
              initial={reduceMotion ? false : { opacity: 0.4, scale: 0.97 }}
              animate={{ opacity: 1, scale: zoomed ? 1.75 : 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.28 }}
              onClick={() => setZoomed((prev) => !prev)}
              onMouseMove={(event) => {
                if (!zoomed) return;
                const rect = event.currentTarget.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                setOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
              }}
              style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
              className={`relative z-10 max-h-[72vh] max-w-full rounded-2xl object-contain shadow-2xl ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            />

            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                onNavigate((activeIndex + 1) % photos.length);
              }}
              aria-label="Siguiente fotografía"
              className="absolute right-3 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-slate-950/70 text-white backdrop-blur-md transition hover:border-[#C79D3F] hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] sm:right-6"
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          </div>

          {/* Caption bar */}
          <div className="border-t border-white/10 bg-slate-950/80 px-4 py-4 text-center text-white sm:px-6">
            <p className="font-serif text-base font-bold sm:text-lg">{current.title}</p>
            <p className="mx-auto mt-1 max-w-2xl text-xs text-white/75 sm:text-sm">{current.caption}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
