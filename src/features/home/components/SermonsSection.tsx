import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Headphones, UserRound } from 'lucide-react';
import type { Sermon } from '../../../types';
import type { PageSection } from '../types';
import { getYoutubeId } from '../utils';
import { contentCardLinkClass } from './ContentCardStyles';

interface SermonsSectionProps {
  sectionData: PageSection;
  sermons: Sermon[];
  loading: boolean;
  error?: unknown;
}

export const SermonsSection = ({ sectionData, sermons, loading, error }: SermonsSectionProps) => {
  const { title, subtitle } = sectionData;
  const [viewport, setViewport] = useState<'mobile' | 'tablet' | 'desktop'>(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth < 640) return 'mobile';
    if (window.innerWidth < 1024) return 'tablet';
    return 'desktop';
  });
  const [failedCovers, setFailedCovers] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const updateViewport = () => {
      const nextViewport = window.innerWidth < 640
        ? 'mobile'
        : window.innerWidth < 1024 ? 'tablet' : 'desktop';
      setViewport((current) => current === nextViewport ? current : nextViewport);
    };

    window.addEventListener('resize', updateViewport, { passive: true });
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const formatDate = (dateStr: string) => {
    const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = dateOnlyMatch
      ? new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
      : new Date(dateStr);
    return date.toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCompactDate = (dateStr: string) => {
    const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = dateOnlyMatch
      ? new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
      : new Date(dateStr);
    return date.toLocaleDateString('es-EC', { year: '2-digit', month: 'short', day: 'numeric' });
  };

  const sermonMedia = useMemo(() => sermons.map((sermon) => {
    const youtubeId = getYoutubeId(sermon.youtube_url);
    return {
      sermon,
      youtubeId,
      imageUrl: failedCovers.has(sermon.id) ? null : sermon.metadata?.cover_image_url || (youtubeId
        ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`
        : null),
    };
  }), [failedCovers, sermons]);

  const baseCount = viewport === 'mobile' ? 2 : viewport === 'tablet' ? 6 : 8;
  const maxCount = viewport === 'mobile' ? 2 : 12;
  const compactCardsInBase = sermonMedia
    .slice(0, baseCount)
    .filter(({ imageUrl }) => !imageUrl).length;
  const visibleCount = Math.min(sermonMedia.length, baseCount + compactCardsInBase, maxCount);
  const visibleSermons = sermonMedia.slice(0, visibleCount);

  return (
    <section id="sermons" aria-labelledby="home-sermons-title" className="bg-slate-50 dark:bg-[#0a0f1d] py-16 border-y border-slate-200 dark:border-white/5 scroll-mt-24 transition-colors duration-300 !mt-0 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12 relative z-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div className="space-y-3 text-left">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-amber-800 dark:text-amber-200/80">
              <span aria-hidden="true" className="h-px w-7 bg-current" /> Una palabra para ti
            </span>
            <div>
              <h2 id="home-sermons-title" className="editorial-heading-accent text-3xl md:text-4xl font-serif font-bold text-slate-900 dark:text-white">
                {title || 'Últimos Mensajes'}
              </h2>
            </div>
            {subtitle && (
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-xl">
                  {subtitle}
                </p>
              </div>
            )}
          </div>
          <div>
            <Link
              to="/predicas"
              className="text-church-gold-emphasis hover:brightness-90 dark:hover:brightness-110 text-sm font-semibold flex min-h-11 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 whitespace-nowrap"
            >
              Ver Todos los Mensajes
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div role="status" aria-busy="true" className="py-10 text-center text-sm text-slate-600 dark:text-slate-300">Cargando mensajes…</div>
        ) : error ? (
          <p role="status" className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">No se pudieron cargar los mensajes. Inténtalo más tarde.</p>
        ) : visibleSermons.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center text-sm font-semibold text-slate-600 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-300">No hay mensajes disponibles por el momento.</div>
        ) : (
          <div className="ij-messages grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-start gap-3 sm:gap-5 lg:gap-6">
            {visibleSermons.map(({ sermon, imageUrl, youtubeId }) => {
              const hasImage = !!imageUrl;
              const sermonDate = sermon.date || sermon.created_at;
              return (
                <Link
                  key={sermon.id}
                  to={`/predicas/${sermon.id}`}
                  data-cursor-media={youtubeId ? "video" : undefined}
                  aria-label={`Ver prédica: ${sermon.title}`}
                  className={`${contentCardLinkClass} ${hasImage ? '' : 'min-h-[150px] sm:min-h-[170px]'}`}
                >
                  {hasImage ? (
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={imageUrl ?? undefined}
                        alt={`Miniatura de la prédica: ${sermon.title}`}
                        sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 23vw"
                        className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                        onError={(event) => {
                          const image = event.currentTarget;
                          if (youtubeId && !image.dataset.fallback) {
                            image.dataset.fallback = 'true';
                            image.src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
                          } else {
                            setFailedCovers((current) => {
                              if (current.has(sermon.id)) return current;
                              const next = new Set(current);
                              next.add(sermon.id);
                              return next;
                            });
                          }
                        }}
                      />
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                      <span aria-hidden="true" className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/65 text-white backdrop-blur-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110">
                        <Headphones size={15} />
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 px-4 pt-4 text-amber-700 dark:text-amber-300">
                      <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-church-gold-emphasis-soft text-church-gold-emphasis">
                        <Headphones size={17} />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Prédica reciente</span>
                    </div>
                  )}

                  <div className={`relative flex flex-1 flex-col ${hasImage ? 'p-3 sm:p-4' : 'px-4 pb-4 pt-3'}`}>
                    <span aria-hidden="true" className="mb-3 h-0.5 w-8 rounded-full bg-amber-600/70 dark:bg-amber-300/70 motion-safe:transition-all motion-safe:duration-500 motion-safe:group-hover:w-14" />
                    <h3 className="break-words font-serif text-sm font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-800 dark:text-white dark:group-hover:text-amber-200 sm:text-base">
                      {sermon.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-slate-100 pt-2.5 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:text-slate-400 sm:text-xs">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <UserRound size={13} className="shrink-0" />
                        <span className="break-words">{sermon.pastor_name}</span>
                      </span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <CalendarDays size={12} />
                        <time dateTime={sermonDate}>
                          <span className="sm:hidden">{formatCompactDate(sermonDate)}</span>
                          <span className="hidden sm:inline">{formatDate(sermonDate)}</span>
                        </time>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
