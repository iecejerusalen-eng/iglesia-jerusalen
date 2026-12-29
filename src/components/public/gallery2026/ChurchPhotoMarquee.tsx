// Adaptado desde el patrón Marquee horizontal de doble fila de Magic UI (D:\COMPONENTES\src\previews\magicui\MarqueePreview.tsx).

import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ChurchPhoto2026 } from '../../../data/churchPhotos2026';
import './gallery2026.css';

interface ChurchPhotoMarqueeProps {
  photos: ChurchPhoto2026[];
  onPhotoClick?: (photo: ChurchPhoto2026) => void;
  title?: string;
  subtitle?: string;
  ctaTo?: string;
  ctaLabel?: string;
}

function MarqueeRow({
  items,
  reverse = false,
  duration = '58s',
  onPhotoClick,
}: {
  items: ChurchPhoto2026[];
  reverse?: boolean;
  duration?: string;
  onPhotoClick?: (photo: ChurchPhoto2026) => void;
}) {
  if (items.length === 0) return null;
  const style = { '--gallery-marquee-duration': duration } as CSSProperties;

  return (
    <div className="gallery-marquee-row overflow-hidden py-1.5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div
        className={`gallery-marquee-track gap-4 ${reverse ? 'gallery-marquee-track--reverse' : ''}`}
        style={style}
      >
        {[0, 1].map((duplicateIdx) => (
          <div
            key={duplicateIdx}
            className="flex shrink-0 items-center gap-4 pr-4"
            aria-hidden={duplicateIdx === 1 ? true : undefined}
          >
            {items.map((photo) => {
              const cardContent = (
                <>
                  <img
                    src={photo.url}
                    alt={duplicateIdx === 1 ? '' : photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_26%] transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-85 transition-opacity group-hover:opacity-100"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-left text-white">
                    <span className="inline-block rounded-md bg-[#C79D3F]/95 px-2 py-0.5 text-[11px] font-semibold text-slate-950">
                      {photo.dateLabel}
                    </span>
                    <p className="mt-1 line-clamp-1 font-serif text-sm font-semibold leading-snug">
                      {photo.category}
                    </p>
                  </div>
                </>
              );

              const sharedClass =
                'gallery-card-glare group relative block h-44 w-64 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 shadow-sm transition-colors duration-300 hover:border-[#C79D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] dark:border-white/10 sm:h-48 sm:w-72';

              if (onPhotoClick) {
                return (
                  <button
                    key={`${duplicateIdx}-${photo.id}`}
                    type="button"
                    tabIndex={duplicateIdx === 1 ? -1 : 0}
                    onClick={() => onPhotoClick(photo)}
                    className={sharedClass}
                  >
                    {cardContent}
                  </button>
                );
              }

              return (
                <Link
                  key={`${duplicateIdx}-${photo.id}`}
                  to={`/galeria-2026?categoria=${encodeURIComponent(photo.categorySlug)}`}
                  tabIndex={duplicateIdx === 1 ? -1 : 0}
                  className={sharedClass}
                >
                  {cardContent}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChurchPhotoMarquee({
  photos,
  onPhotoClick,
  title = 'Un año en movimiento',
  subtitle = 'Pasa el cursor sobre cualquier fotografía para detener el recorrido o haz clic para explorarla.',
  ctaTo = '/galeria-2026',
  ctaLabel = 'Explorar archivo completo',
}: ChurchPhotoMarqueeProps) {
  if (photos.length === 0) return null;
  const midpoint = Math.ceil(photos.length / 2);
  const firstRow = photos.slice(0, midpoint);
  const secondRow = photos.slice(midpoint);

  return (
    <section
      aria-label={title}
      className="relative overflow-hidden py-12 sm:py-16"
    >
      <div className="mx-auto mb-7 flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-end md:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-church-gold-emphasis">
            Archivo fotográfico 2026
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        </div>
        {ctaTo && (
          <Link
            to={ctaTo}
            className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#1E3A8A] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] focus-visible:ring-offset-2"
          >
            {ctaLabel}
            <ArrowRight size={15} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="space-y-3">
        <MarqueeRow items={firstRow} duration="56s" onPhotoClick={onPhotoClick} />
        {secondRow.length > 0 && (
          <MarqueeRow items={secondRow} reverse duration="64s" onPhotoClick={onPhotoClick} />
        )}
      </div>
    </section>
  );
}
