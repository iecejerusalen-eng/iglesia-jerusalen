import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Columns3,
  LayoutGrid,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CHURCH_PHOTO_CATEGORIES_2026,
  CHURCH_PHOTOS_2026,
  EVENT_PHOTO_GROUPS,
  TOTAL_PHOTOS_2026,
  loadFullGallery2026,
  type ChurchPhoto2026,
  type EventPhotoGroup,
} from '../../data/churchPhotos2026';
import CoverflowPhotoShowcase from '../../components/public/gallery2026/CoverflowPhotoShowcase';
import ChurchPhotoMarquee from '../../components/public/gallery2026/ChurchPhotoMarquee';
import PhotoLightbox2026 from '../../components/public/gallery2026/PhotoLightbox2026';
import GalleryNumberTicker from '../../components/public/gallery2026/GalleryNumberTicker';

const PAGE_SIZE = 24;

export default function Gallery2026Page() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [photos, setPhotos] = useState<ChurchPhoto2026[]>(CHURCH_PHOTOS_2026);
  const [isLoadingFull, setIsLoadingFull] = useState(true);
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<EventPhotoGroup>('all');
  const rawCategoryParam = searchParams.get('categoria');
  const activeCategory = useMemo(
    () =>
      rawCategoryParam && CHURCH_PHOTO_CATEGORIES_2026.some((cat) => cat.slug === rawCategoryParam)
        ? rawCategoryParam
        : 'all',
    [rawCategoryParam]
  );
  const [layoutMode, setLayoutMode] = useState<'masonry' | 'grid'>('masonry');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const explorerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;
    void loadFullGallery2026().then((fullList) => {
      if (!cancelled) {
        setPhotos(fullList);
        setIsLoadingFull(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const marqueePhotos = useMemo(() => {
    const landscape = photos.filter((photo) => photo.width >= photo.height);
    const pool = landscape.length >= 16 ? landscape : photos;
    const picked: ChurchPhoto2026[] = [];
    const seen = new Set<string>();
    for (const photo of pool) {
      if (picked.length >= 16) break;
      if (!seen.has(photo.categorySlug)) {
        seen.add(photo.categorySlug);
        picked.push(photo);
      }
    }
    return picked.length >= 12 ? picked : pool.slice(0, 16);
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    const normalizedQuery = query
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    return photos.filter((photo) => {
      if (activeCategory !== 'all' && photo.categorySlug !== activeCategory) return false;
      if (activeGroup !== 'all' && photo.eventGroup !== activeGroup) return false;
      if (!normalizedQuery) return true;
      const haystack = `${photo.title} ${photo.category} ${photo.caption} ${photo.dateLabel} ${photo.tags.join(' ')}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, activeGroup, photos, query]);

  const displayedPhotos = useMemo(
    () => filteredPhotos.slice(0, visibleCount),
    [filteredPhotos, visibleCount]
  );

  const hasMore = visibleCount < filteredPhotos.length;

  const handleSelectCategory = useCallback(
    (slug: string, shouldScroll = false) => {
      setActiveGroup('all');
      setVisibleCount(PAGE_SIZE);
      if (slug === 'all') {
        const next = new URLSearchParams(searchParams);
        next.delete('categoria');
        setSearchParams(next, { replace: true });
      } else {
        setSearchParams({ categoria: slug }, { replace: true });
      }
      if (shouldScroll) {
        explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [searchParams, setSearchParams]
  );

  const handleSelectGroup = (group: EventPhotoGroup) => {
    setActiveGroup(group);
    setVisibleCount(PAGE_SIZE);
    const next = new URLSearchParams(searchParams);
    next.delete('categoria');
    setSearchParams(next, { replace: true });
  };

  const openPhotoInLightbox = (photo: ChurchPhoto2026) => {
    const idx = filteredPhotos.findIndex((item) => item.id === photo.id);
    if (idx !== -1) {
      setLightboxIndex(idx);
      return;
    }
    setActiveGroup('all');
    setQuery('');
    const next = new URLSearchParams(searchParams);
    next.delete('categoria');
    setSearchParams(next, { replace: true });
    const globalIdx = photos.findIndex((item) => item.id === photo.id);
    setLightboxIndex(globalIdx !== -1 ? globalIdx : 0);
  };

  const clearAllFilters = () => {
    setQuery('');
    setActiveGroup('all');
    handleSelectCategory('all');
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 pb-24 text-slate-950 dark:bg-[#030817] dark:text-white">
      <Helmet>
        <title>Galería 2026 | Iglesia Jerusalén</title>
        <meta
          name="description"
          content={`Explora el archivo fotográfico completo 2026 de Iglesia Jerusalén: ${TOTAL_PHOTOS_2026} fotografías reales de nuestras 20 celebraciones, ministerios, misiones y comunidad.`}
        />
      </Helmet>

      {/* Atmospheric radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top_left,rgba(30,58,138,0.18),transparent_42%),radial-gradient(circle_at_top_right,rgba(199,157,63,0.16),transparent_38%)]"
      />

      {/* Cinematic Hero */}
      <section className="relative isolate overflow-hidden bg-[#07132f] px-4 pb-16 pt-24 text-white sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#C79D3F]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-blue-500/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl">
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-bold text-white/85 backdrop-blur-md transition hover:border-[#C79D3F]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Volver al inicio
          </Link>

          <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-amber-200">
                <Sparkles size={13} aria-hidden="true" />
                Memoria viva · Temporada 2026
              </span>
              <h1 className="mt-5 font-serif text-4xl font-black leading-[1.06] tracking-tight sm:text-6xl">
                Cada encuentro, <span className="text-church-gold-gradient">una historia de fe</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                Recorre el archivo fotográfico real de Iglesia Jerusalén en 2026: aniversarios, misiones, adoración, cadetes, escuela bíblica vacacional y vida en familia.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur-xl sm:p-5">
                <p className="font-serif text-2xl font-black text-[#FFD679] sm:text-4xl">
                  <GalleryNumberTicker value={TOTAL_PHOTOS_2026} />
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                  Fotografías
                </p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur-xl sm:p-5">
                <p className="font-serif text-2xl font-black text-white sm:text-4xl">
                  <GalleryNumberTicker value={CHURCH_PHOTO_CATEGORIES_2026.length} />
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                  Eventos
                </p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur-xl sm:p-5">
                <p className="font-serif text-2xl font-black text-blue-200 sm:text-4xl">
                  <GalleryNumberTicker value={12} suffix="+" />
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                  Ministerios
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OriginKit-inspired 3D Coverflow Showcase */}
      <div className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <CoverflowPhotoShowcase
          categories={CHURCH_PHOTO_CATEGORIES_2026}
          activeSlug={activeCategory}
          onSelectCategory={(slug) => handleSelectCategory(slug, true)}
        />
      </div>

      {/* Magic UI-inspired Dual-Row Marquee */}
      <div className="mt-8">
        <ChurchPhotoMarquee
          photos={marqueePhotos}
          onPhotoClick={openPhotoInLightbox}
          title="Recorrido destacado 2026"
          subtitle="Desplázate visualmente por nuestras celebraciones. Pasa el cursor para pausar o abre cualquier imagen en zoom."
          ctaTo=""
        />
      </div>

      {/* Full Searchable Explorer */}
      <section
        ref={explorerRef}
        id="archivo-completo"
        aria-labelledby="archive-explorer-title"
        className="mx-auto mt-6 max-w-7xl scroll-mt-24 space-y-6 px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-[2rem] border border-white/70 bg-white/80 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70 sm:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-church-gold-emphasis">
                Explorador interactivo
              </p>
              <h2 id="archive-explorer-title" className="mt-1 font-serif text-3xl font-black text-slate-950 dark:text-white">
                Archivo fotográfico completo
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              {isLoadingFull ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1.5 text-blue-700 dark:text-blue-300">
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  Cargando las {TOTAL_PHOTOS_2026} fotos…
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-[#C79D3F]/15 px-3 py-1.5 text-amber-900 dark:text-amber-200">
                  <Camera size={14} aria-hidden="true" />
                  Mostrando {displayedPhotos.length} de {filteredPhotos.length} fotos
                </span>
              )}
            </div>
          </div>

          {/* Search + layout switch */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Buscar fotografías</span>
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Buscar por evento, ministerio o mes (ej. cadetes, bucay, navidad)…"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 text-sm outline-none transition focus:border-[#C79D3F] focus:ring-4 focus:ring-[#C79D3F]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </label>

            <div className="flex shrink-0 items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setLayoutMode('masonry')}
                aria-pressed={layoutMode === 'masonry'}
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-black transition ${
                  layoutMode === 'masonry'
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Columns3 size={15} aria-hidden="true" />
                Masonry
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                aria-pressed={layoutMode === 'grid'}
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-black transition ${
                  layoutMode === 'grid'
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <LayoutGrid size={15} aria-hidden="true" />
                Cuadrícula
              </button>
            </div>
          </div>

          {/* Group filter pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {EVENT_PHOTO_GROUPS.map((group) => {
              const active = activeGroup === group.id && activeCategory === 'all';
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectGroup(group.id)}
                  className={`rounded-full px-4 py-2 text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] ${
                    active
                      ? 'bg-[#1E3A8A] text-white shadow-md dark:bg-[#C79D3F] dark:text-slate-950'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-[#C79D3F] dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          {/* Category filter pills */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleSelectCategory('all')}
              aria-pressed={activeCategory === 'all'}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                activeCategory === 'all'
                  ? 'bg-[#C79D3F]/20 text-amber-900 ring-1 ring-[#C79D3F]/50 dark:text-amber-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              Todas las carpetas ({TOTAL_PHOTOS_2026})
            </button>
            {CHURCH_PHOTO_CATEGORIES_2026.map((category) => {
              const active = activeCategory === category.slug;
              return (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => handleSelectCategory(category.slug)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#C79D3F] text-slate-950 shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {category.shortLabel} ({category.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo Results */}
        {displayedPhotos.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-16 text-center dark:border-white/15 dark:bg-white/5">
            <Camera size={40} className="mx-auto text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-xl font-bold">No encontramos fotografías</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Intenta otro término de búsqueda o limpia los filtros activos.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-full bg-[#1E3A8A] px-5 py-2.5 text-xs font-black text-white transition hover:bg-blue-900"
            >
              Ver todas las {TOTAL_PHOTOS_2026} fotos
            </button>
          </div>
        ) : layoutMode === 'masonry' ? (
          <div className="columns-2 gap-4 space-y-4 sm:columns-3 lg:columns-4">
            {displayedPhotos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="gallery-card-glare group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-white/70 bg-slate-900 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#C79D3F] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] dark:border-white/10"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
                <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-white opacity-0 transition-[transform,opacity] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <span className="inline-block rounded-md bg-[#C79D3F] px-2 py-0.5 text-[11px] font-semibold text-slate-950">
                    {photo.dateLabel}
                  </span>
                  <p className="mt-1 line-clamp-1 font-serif text-sm font-semibold">{photo.category}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {displayedPhotos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="gallery-card-glare group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/70 bg-slate-900 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#C79D3F] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] dark:border-white/10"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_26%] transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <span className="inline-block rounded-md bg-[#C79D3F]/95 px-2 py-0.5 text-[11px] font-semibold text-slate-950">
                    {photo.dateLabel}
                  </span>
                  <p className="mt-1 line-clamp-1 font-serif text-xs font-semibold sm:text-sm">
                    {photo.category}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Load more button */}
        {hasMore && (
          <div className="pt-6 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1E3A8A] px-8 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] focus-visible:ring-offset-2"
            >
              Cargar más fotografías ({filteredPhotos.length - visibleCount} restantes)
            </button>
          </div>
        )}
      </section>

      <PhotoLightbox2026
        photos={filteredPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIndex) => setLightboxIndex(nextIndex)}
      />
    </main>
  );
}
