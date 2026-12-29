import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../config/supabase';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Camera,
  LayoutGrid,
  List as ListIcon,
  Search,
  User as UserIcon,
  Users,
} from 'lucide-react';
import type { Ministry } from '../../types';
import {
  getPhotosByCategory,
  getPhotosForMinistry,
  resolveMinistryCoverPhoto,
} from '../../data/churchPhotos2026';

const stripHtmlAndTruncate = (html: string | null | undefined, maxLength: number = 115) => {
  if (!html) return '';
  const plainText = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (plainText.length <= maxLength) return plainText;
  return plainText.substring(0, maxLength).trimEnd() + '…';
};

type CategoryFilter = 'all' | 'departamento' | 'ministerio';

const HERO_MOSAIC_SLUGS = ['aniversario', 'noche-alabanza', 'misiones-bucay'] as const;

const MinistriesOverview = () => {
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [imageErrors, setImageErrors] = useState<Record<string, 'primary' | 'fallback'>>({});

  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    const saved = localStorage.getItem('iglesia_ministries_view_mode');
    return saved === 'list' ? 'list' : 'grid';
  });

  useEffect(() => {
    localStorage.setItem('iglesia_ministries_view_mode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    let cancelled = false;
    const fetchMinistries = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const { data, error } = await supabase
          .from('ministries')
          .select('id, name, slug, category, description, leader_name, schedule, image_url, theme_color, anniversary_date, created_at')
          .order('name');
        if (error) throw error;
        if (!cancelled) {
          setMinistries(data ?? []);
        }
      } catch (err) {
        console.error('Error loading ministries:', err);
        if (!cancelled) {
          setLoadError('No pudimos cargar los ministerios en este momento. Intenta nuevamente en unos segundos.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchMinistries();
    return () => {
      cancelled = true;
    };
  }, []);

  const heroPhotos = useMemo(() => {
    return HERO_MOSAIC_SLUGS.map((slug) => {
      const list = getPhotosByCategory(slug);
      return list.find((p) => p.width > p.height) ?? list[0] ?? null;
    }).filter((p): p is NonNullable<typeof p> => p !== null);
  }, []);

  const filteredMinistries = useMemo(() => {
    const normalized = filterQuery.trim().toLocaleLowerCase('es');
    return ministries.filter((m) => {
      const cat = (m.category || '').toLocaleLowerCase('es');
      if (categoryFilter === 'departamento' && !cat.includes('departamento')) return false;
      if (categoryFilter === 'ministerio' && cat.includes('departamento')) return false;
      if (!normalized) return true;
      return (
        m.name.toLocaleLowerCase('es').includes(normalized) ||
        (m.description ?? '').toLocaleLowerCase('es').includes(normalized) ||
        (m.leader_name ?? '').toLocaleLowerCase('es').includes(normalized)
      );
    });
  }, [categoryFilter, filterQuery, ministries]);

  const counts = useMemo(() => {
    const dept = ministries.filter((m) => (m.category || '').toLocaleLowerCase('es').includes('departamento')).length;
    return { all: ministries.length, departamento: dept, ministerio: ministries.length - dept };
  }, [ministries]);

  return (
    <main className="min-h-screen bg-slate-50 pb-24 text-slate-900 dark:bg-[#060b18] dark:text-slate-100">
      {/* Editorial Hero */}
      <section id="ministries_hero" className="border-b border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#0b1224]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-28 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:px-8 lg:pb-16 lg:pt-32">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-church-gold-emphasis">
              Comunidad y servicio · Iglesia Jerusalén
            </p>
            <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
              Nuestros ministerios y departamentos
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
              Cada departamento reúne personas reales que oran, enseñan, cantan y sirven juntas. Encuentra el espacio donde crecer con tu familia.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#ministries_grid"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1E3A8A] px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] focus-visible:ring-offset-2"
              >
                Explorar ministerios
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link
                to="/galeria-2026"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition-colors hover:border-[#C79D3F] hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] dark:border-white/15 dark:bg-transparent dark:text-slate-100 dark:hover:border-[#C79D3F]"
              >
                <Camera size={16} aria-hidden="true" />
                Ver galería 2026
              </Link>
            </div>
          </div>

          {/* Real 2026 editorial photo mosaic */}
          {heroPhotos.length >= 3 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4" aria-label="Fotografías recientes de nuestros ministerios">
              <figure className="col-span-2 overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800">
                <img
                  src={heroPhotos[0].url}
                  alt={heroPhotos[0].alt}
                  width={heroPhotos[0].width}
                  height={heroPhotos[0].height}
                  className="aspect-[16/9] h-full w-full object-cover object-[50%_28%]"
                />
              </figure>
              <figure className="overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800">
                <img
                  src={heroPhotos[1].url}
                  alt={heroPhotos[1].alt}
                  width={heroPhotos[1].width}
                  height={heroPhotos[1].height}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] h-full w-full object-cover object-[50%_28%]"
                />
              </figure>
              <figure className="overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800">
                <img
                  src={heroPhotos[2].url}
                  alt={heroPhotos[2].alt}
                  width={heroPhotos[2].width}
                  height={heroPhotos[2].height}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] h-full w-full object-cover object-[50%_28%]"
                />
              </figure>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Clean Toolbar */}
        <section
          aria-label="Filtrar y buscar ministerios"
          className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <label htmlFor="ministry-search" className="sr-only">
                Buscar ministerio o líder
              </label>
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="ministry-search"
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Buscar por nombre o líder…"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/15 dark:bg-slate-900 dark:text-white dark:focus:border-[#C79D3F] dark:focus:ring-[#C79D3F]/20"
              />
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tipo de agrupación">
              {(
                [
                  { id: 'all', label: `Todos (${counts.all})` },
                  { id: 'departamento', label: `Departamentos (${counts.departamento})` },
                  { id: 'ministerio', label: `Ministerios (${counts.ministerio})` },
                ] as const
              ).map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`min-h-10 rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] ${
                      active
                        ? 'bg-[#1E3A8A] text-white dark:bg-[#C79D3F] dark:text-slate-950'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-white/30'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 lg:justify-end">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400" aria-live="polite">
              Mostrando <strong className="font-semibold text-slate-900 dark:text-white">{filteredMinistries.length}</strong> {filteredMinistries.length === 1 ? 'resultado' : 'resultados'}
            </p>
            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-white/10 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Vista de cuadrícula"
                aria-pressed={viewMode === 'grid'}
                className={`grid size-9 place-items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] ${
                  viewMode === 'grid'
                    ? 'bg-slate-100 text-[#1E3A8A] dark:bg-white/10 dark:text-[#FFD679]'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <LayoutGrid size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Vista de lista"
                aria-pressed={viewMode === 'list'}
                className={`grid size-9 place-items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] ${
                  viewMode === 'list'
                    ? 'bg-slate-100 text-[#1E3A8A] dark:bg-white/10 dark:text-[#FFD679]'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <ListIcon size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Cargando ministerios">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
                <div className="aspect-[16/10] animate-pulse bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center dark:border-rose-500/20 dark:bg-rose-950/30">
            <p className="text-sm font-medium text-rose-800 dark:text-rose-200">{loadError}</p>
          </div>
        ) : filteredMinistries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/15 dark:bg-slate-900">
            <Users size={36} className="mx-auto text-slate-300 dark:text-slate-600" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-xl font-bold text-slate-900 dark:text-white">No encontramos ministerios con ese filtro</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Prueba con otro término o muestra todos los departamentos.</p>
            <button
              type="button"
              onClick={() => {
                setFilterQuery('');
                setCategoryFilter('all');
              }}
              className="mt-5 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-900"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div
            id="ministries_grid"
            className={`scroll-mt-28 ${
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
                : 'flex flex-col gap-5'
            }`}
          >
            {filteredMinistries.map((min) => {
              const directPhotos2026 = getPhotosForMinistry(min.name || min.slug);
              const photos2026 =
                directPhotos2026.length > 0
                  ? directPhotos2026
                  : min.slug
                    ? getPhotosForMinistry(min.slug)
                    : [];

              const preferredUrl = resolveMinistryCoverPhoto(min.name, min.slug, min.image_url);
              const secondaryUrl = preferredUrl !== min.image_url ? min.image_url ?? undefined : undefined;
              const errorStage = imageErrors[min.id];
              const displayImageUrl =
                errorStage === 'fallback'
                  ? undefined
                  : errorStage === 'primary'
                    ? secondaryUrl
                    : preferredUrl;

              const isDepartment = (min.category || '').toLocaleLowerCase('es').includes('departamento');

              return (
                <Link
                  key={min.id}
                  to={`/ministerios/${min.slug}`}
                  className={`group overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-colors duration-200 hover:border-[#C79D3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] dark:border-white/10 dark:bg-slate-900 dark:hover:border-[#C79D3F]/80 flex ${
                    viewMode === 'grid' ? 'h-full flex-col' : 'flex-col sm:flex-row'
                  }`}
                >
                  <div
                    className={`relative shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800 ${
                      viewMode === 'grid' ? 'aspect-[16/10] w-full' : 'aspect-[16/10] sm:aspect-auto sm:w-72'
                    }`}
                  >
                    {displayImageUrl ? (
                      <img
                        src={displayImageUrl}
                        alt={min.name}
                        loading="lazy"
                        decoding="async"
                        onError={() => {
                          setImageErrors((prev) => ({
                            ...prev,
                            [min.id]: prev[min.id] === 'primary' ? 'fallback' : 'primary',
                          }));
                        }}
                        className="h-full w-full object-cover object-[50%_24%]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-300 dark:text-slate-600">
                        <Users size={48} aria-hidden="true" />
                      </div>
                    )}

                    {photos2026.length > 0 && (
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                        <Camera size={12} className="text-[#FFD679]" aria-hidden="true" />
                        {photos2026.length} {photos2026.length === 1 ? 'foto' : 'fotos'} 2026
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-medium text-church-gold-emphasis">
                        {isDepartment ? 'Departamento' : min.category || 'Ministerio'}
                      </span>
                      <ArrowUpRight
                        size={17}
                        aria-hidden="true"
                        className="shrink-0 text-slate-400 transition-colors group-hover:text-[#1E3A8A] dark:group-hover:text-[#FFD679]"
                      />
                    </div>

                    <h2 className="mt-1.5 font-serif text-xl font-bold leading-snug text-slate-950 transition-colors group-hover:text-[#1E3A8A] dark:text-white dark:group-hover:text-[#FFD679] sm:text-2xl">
                      {min.name}
                    </h2>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {stripHtmlAndTruncate(min.description, viewMode === 'list' ? 170 : 120)}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <UserIcon size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">{min.leader_name || 'Liderazgo por confirmar'}</span>
                      </span>
                      {min.schedule && (
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Calendar size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="truncate">{min.schedule}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Calm CTA */}
        <section
          id="ministries_volunteer"
          className="mt-12 rounded-2xl border border-slate-200 bg-white px-6 py-10 dark:border-white/10 dark:bg-[#0b1224] sm:px-10 sm:py-12"
        >
          <div id="ministries_join" className="flex scroll-mt-28 flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-church-gold-emphasis">Servicio congregacional</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                ¿Te gustaría servir en un ministerio?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Escríbenos o conversa con el líder de cualquier departamento después del culto. Siempre hay espacio para aportar tus dones.
              </p>
            </div>
            <Link
              to="/contacto"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-[#1E3A8A] px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C79D3F] focus-visible:ring-offset-2"
            >
              Contactar a un líder
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};

export default MinistriesOverview;
