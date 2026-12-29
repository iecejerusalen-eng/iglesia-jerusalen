import { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ArrowRight, Camera, Expand, MapPin, Share2, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { CHURCH_LOCATION } from '../../components/map/churchLocation';
import { ANNIVERSARY_65_PHOTOS } from '../../data/churchPhotos2026';

interface AnniversaryGalleryItem {
  id: string;
  src: string;
  alt: string;
  label: string;
  caption: string;
  width: number;
  height: number;
}

const ORDERED_REAL_PHOTOS = [
  ...ANNIVERSARY_65_PHOTOS.filter((photo) => photo.width >= photo.height),
  ...ANNIVERSARY_65_PHOTOS.filter((photo) => photo.width < photo.height),
];

const REAL_GALLERY_ITEMS: AnniversaryGalleryItem[] = ANNIVERSARY_65_PHOTOS.map((photo, index) => ({
  id: photo.id,
  src: photo.url,
  alt: photo.alt,
  label: `Celebración del 65.º aniversario · ${index + 1}`,
  caption: photo.caption,
  width: photo.width,
  height: photo.height,
}));

const BEST_LANDSCAPE_PHOTO = ORDERED_REAL_PHOTOS[0];
const ORDERED_REAL_ITEMS: AnniversaryGalleryItem[] = BEST_LANDSCAPE_PHOTO
  ? [
      {
        id: BEST_LANDSCAPE_PHOTO.id,
        src: BEST_LANDSCAPE_PHOTO.url,
        alt: BEST_LANDSCAPE_PHOTO.alt,
        label: 'Celebración del 65.º aniversario · 1',
        caption: BEST_LANDSCAPE_PHOTO.caption,
        width: BEST_LANDSCAPE_PHOTO.width,
        height: BEST_LANDSCAPE_PHOTO.height,
      },
      ...REAL_GALLERY_ITEMS.filter((item) => item.id !== BEST_LANDSCAPE_PHOTO.id),
    ]
  : REAL_GALLERY_ITEMS;

const FACADE_CONTEXT_ITEMS: AnniversaryGalleryItem[] = [
  {
    id: 'facade-jerusalen',
    src: '/images/cuadrangular/jerusalen.webp',
    alt: 'Fachada actual de la Iglesia Evangélica Cuadrangular Jerusalén en Milagro',
    label: 'Nuestra casa en Milagro',
    caption: 'Un lugar para crecer, servir y encontrarnos.',
    width: 1200,
    height: 800,
  },
  {
    id: 'facade-fallback',
    src: '/images/church-welcome-fallback.webp',
    alt: 'Representación digital de la fachada de Iglesia Jerusalén',
    label: 'Una representación de nuestra fachada',
    caption: 'Ilustración conmemorativa de nuestra iglesia en Milagro.',
    width: 1200,
    height: 800,
  },
];

const GALLERY: AnniversaryGalleryItem[] = [
  ...ORDERED_REAL_ITEMS,
  ...FACADE_CONTEXT_ITEMS,
];

const ANNIVERSARY_SHARE_TEXT = 'Recordamos el 65.º aniversario de Iglesia Jerusalén, celebrado el 25 de octubre de 2026. Damos gracias a Dios por cada persona que forma parte de esta comunidad.';

export default function Anniversary65() {
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const image = GALLERY[activeImage] ?? GALLERY[0];
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${ANNIVERSARY_SHARE_TEXT} ${window.location.origin}/aniversario-65`)}`;

  const moveImage = useCallback((direction: -1 | 1) => {
    setActiveImage((current) => (current + direction + GALLERY.length) % GALLERY.length);
  }, []);

  const moveLightbox = useCallback((direction: -1 | 1) => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current + direction + ORDERED_REAL_ITEMS.length) % ORDERED_REAL_ITEMS.length;
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  useEffect(() => {
    const activeThumb = thumbnailRefs.current[activeImage];
    if (activeThumb && typeof activeThumb.scrollIntoView === 'function') {
      activeThumb.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeImage, prefersReducedMotion]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = window.requestAnimationFrame(() => lightboxCloseRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        moveLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        moveLightbox(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.requestAnimationFrame(() => previousFocusRef.current?.focus());
    };
  }, [lightboxIndex, closeLightbox, moveLightbox]);

  const activeLightboxPhoto = lightboxIndex !== null ? ORDERED_REAL_ITEMS[lightboxIndex] : null;

  return (
    <>
      <Helmet>
        <title>65.º aniversario | Iglesia Jerusalén</title>
        <meta name="description" content="Una página de gratitud por los 65 años de Iglesia Jerusalén y su comunidad en Milagro, Ecuador." />
        <meta property="og:title" content="65.º aniversario | Iglesia Jerusalén" />
        <meta property="og:description" content="Testigos fieles en nuestra comunidad y hasta los confines de la tierra." />
        <meta property="og:image" content={`${window.location.origin}${BEST_LANDSCAPE_PHOTO?.url ?? '/images/cuadrangular/jerusalen.webp'}`} />
      </Helmet>

      <main className="overflow-hidden bg-[#f8fafc] text-slate-950 dark:bg-slate-950 dark:text-white">
        <section aria-labelledby="anniversary-title" className="relative isolate">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_10%_10%,rgba(199,157,63,.14),transparent_28%),radial-gradient(circle_at_90%_35%,rgba(30,58,138,.12),transparent_34%)] dark:bg-[radial-gradient(circle_at_10%_10%,rgba(199,157,63,.1),transparent_28%),radial-gradient(circle_at_90%_35%,rgba(30,58,138,.22),transparent_34%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:px-12 lg:pb-24">
            <div className="min-w-0">
              <Link to="/" className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-blue-900 transition-colors hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:text-blue-200 dark:hover:text-amber-200">
                <ArrowLeft size={16} aria-hidden="true" /> Volver al inicio
              </Link>
              <p className="mt-9 inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-amber-100/70 px-3.5 py-2 text-[10px] font-black uppercase tracking-[.18em] text-amber-900 dark:border-amber-200/20 dark:bg-amber-200/10 dark:text-amber-200">
                <Sparkles size={14} aria-hidden="true" /> Archivo histórico · 65.º aniversario
              </p>
              <h1 id="anniversary-title" className="mt-6 max-w-3xl font-serif text-4xl font-black leading-[1.02] tracking-tight text-[#10274a] dark:text-white sm:text-6xl lg:text-7xl">
                Testigos fieles <span className="text-blue-800 dark:text-blue-300">en nuestra comunidad</span> y hasta los confines de la tierra.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">
                Damos gracias a Dios por este aniversario y por cada persona que comparte la vida de Iglesia Jerusalén.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 text-sm font-black text-white shadow-lg shadow-blue-950/15 transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300">
                  Compartir este recuerdo <Share2 size={16} aria-hidden="true" />
                </a>
                <a href={CHURCH_LOCATION.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-5 text-sm font-bold text-slate-800 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10">
                  Cómo llegar <MapPin size={16} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="relative min-w-0">
              <figure className="overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_-35px_rgba(15,23,42,.55)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/85">
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    key={image.src}
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-[50%_28%]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent px-5 pb-5 pt-16 text-white sm:px-7 sm:pb-7">
                    <figcaption className="font-serif text-xl font-bold sm:text-2xl">{image.label}</figcaption>
                    <p className="mt-1 text-xs text-white/80">{image.caption}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-3 sm:p-4">
                  <button type="button" onClick={() => moveImage(-1)} aria-label="Imagen anterior" className="grid size-11 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:border-white/10 dark:text-white dark:hover:bg-white/10">
                    <ArrowLeft size={18} aria-hidden="true" />
                  </button>
                  <p aria-live="polite" className="min-w-0 truncate text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                    {activeImage + 1} de {GALLERY.length} · {image.label}
                  </p>
                  <button type="button" onClick={() => moveImage(1)} aria-label="Imagen siguiente" className="grid size-11 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:border-white/10 dark:text-white dark:hover:bg-white/10">
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </div>

                <div
                  role="region"
                  aria-label="Miniaturas del 65.º aniversario"
                  className="border-t border-slate-200/80 bg-slate-50/80 px-3 py-3 dark:border-white/10 dark:bg-slate-950/60 sm:px-4"
                >
                  <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {GALLERY.map((item, index) => {
                      const isActive = index === activeImage;
                      return (
                        <button
                          key={item.id}
                          ref={(element) => { thumbnailRefs.current[index] = element; }}
                          type="button"
                          onClick={() => setActiveImage(index)}
                          aria-label={`Ver ${item.label}`}
                          aria-current={isActive ? 'true' : undefined}
                          className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 motion-reduce:transition-none ${
                            isActive
                              ? 'border-amber-500 shadow-sm ring-2 ring-amber-400/35'
                              : 'border-transparent opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={item.src}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            width={item.width}
                            height={item.height}
                            className="h-full w-full object-cover object-[50%_25%]"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </section>

        <section aria-labelledby="anniversary-story-title" className="border-y border-slate-200 bg-white/75 dark:border-white/10 dark:bg-white/[.03]">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[.75fr_1.25fr] lg:items-center lg:px-12">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-800 dark:text-amber-300">Archivo del aniversario · evento finalizado</p>
              <h2 id="anniversary-story-title" className="mt-2 font-serif text-3xl font-black text-[#10274a] dark:text-white sm:text-4xl">25 de octubre de 2026</h2>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-900 sm:p-6">
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-200">Damos gracias a Dios por las personas y generaciones que han formado parte de Iglesia Jerusalén. Esta página conserva el motivo de gratitud por sus 65 años y la invitación a seguir compartiendo la fe y la vida en comunidad.</p>
              <div className="mt-5 flex items-start gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
                <MapPin size={20} className="mt-0.5 shrink-0 text-blue-800 dark:text-blue-300" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-sm leading-6 text-slate-700 dark:text-slate-200"><strong className="block text-slate-950 dark:text-white">Iglesia Jerusalén · Milagro</strong>{CHURCH_LOCATION.address}</p>
                <a href={CHURCH_LOCATION.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-black text-blue-800 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:text-blue-200 dark:hover:bg-white/5">Mapa <ArrowRight size={14} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="anniversary-mosaic-title" className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[.18em] text-amber-800 dark:text-amber-300">
                <Camera size={14} aria-hidden="true" /> Fotografía documental · Octubre 2026
              </p>
              <h2 id="anniversary-mosaic-title" className="mt-2 font-serif text-3xl font-black text-[#10274a] dark:text-white sm:text-4xl">
                Recuerdos del 65.º Aniversario
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
              Diez postales reales de gratitud, adoración y encuentro congregacional. Selecciona cualquier fotografía para ampliarla.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {ORDERED_REAL_ITEMS.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  setActiveImage(index);
                  setLightboxIndex(index);
                }}
                aria-label={`Ampliar ${photo.label}`}
                className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:border-white/10 dark:focus-visible:ring-offset-slate-950 motion-reduce:transform-none motion-reduce:transition-none ${
                  index === 0 ? 'col-span-2 aspect-[16/10] sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:aspect-auto' : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  width={photo.width}
                  height={photo.height}
                  className="h-full w-full object-cover object-[50%_25%] transition-transform duration-500 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                <span aria-hidden="true" className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full border border-white/25 bg-slate-950/60 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Expand size={14} />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                    Foto {index + 1} de {ORDERED_REAL_ITEMS.length}
                  </p>
                  <p className="mt-0.5 line-clamp-1 font-serif text-sm font-bold">{photo.label}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="anniversary-share-title" className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="flex flex-col gap-5 rounded-[1.75rem] bg-[#10274a] px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-9">
            <div className="min-w-0">
              <h2 id="anniversary-share-title" className="font-serif text-2xl font-black sm:text-3xl">Nuestra historia continúa</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/80">Consulta los próximos encuentros de nuestra comunidad.</p>
            </div>
            <Link to="/eventos" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-black text-slate-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10274a]">
              Ver próximos eventos <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-7 text-center text-xs text-slate-500 dark:text-slate-400">“Testigos fieles en nuestra comunidad y hasta los confines de la tierra.”</p>
        </section>
      </main>

      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="anniversary-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md sm:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900/90 p-4 text-white shadow-2xl backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300">
                  Recuerdos del 65.º Aniversario · {lightboxIndex + 1} / {ORDERED_REAL_ITEMS.length}
                </p>
                <h3 id="anniversary-lightbox-title" className="truncate font-serif text-lg font-bold sm:text-xl">
                  {activeLightboxPhoto.label}
                </h3>
              </div>
              <button
                ref={lightboxCloseRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Cerrar vista ampliada"
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="relative my-4 flex min-h-0 flex-1 items-center justify-center">
              <button
                type="button"
                onClick={() => moveLightbox(-1)}
                aria-label="Fotografía anterior del aniversario"
                className="absolute left-0 z-10 grid size-10 place-items-center rounded-xl border border-white/15 bg-slate-950/75 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:size-11"
              >
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <img
                src={activeLightboxPhoto.src}
                alt={activeLightboxPhoto.alt}
                width={activeLightboxPhoto.width}
                height={activeLightboxPhoto.height}
                className="max-h-[60dvh] max-w-full rounded-2xl object-contain px-10 sm:px-14"
              />
              <button
                type="button"
                onClick={() => moveLightbox(1)}
                aria-label="Fotografía siguiente del aniversario"
                className="absolute right-0 z-10 grid size-10 place-items-center rounded-xl border border-white/15 bg-slate-950/75 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:size-11"
              >
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="border-t border-white/10 pt-3 text-center text-xs text-slate-200 sm:text-sm">
              {activeLightboxPhoto.caption}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
