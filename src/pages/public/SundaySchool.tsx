import { useCallback, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../config/supabase';
import { useAuthStore } from '../../store/useAuthStore';
import { AnimeFadeUp, AnimeZoomIn, AnimePulseHover } from '../../components/animations/AnimeWrappers';
import { toast } from 'sonner';
import {
  GraduationCap, Award, Lock, RefreshCw, Gamepad2, AlertTriangle, ShieldCheck, ArrowRight
} from 'lucide-react';
import type { Badge } from '../../types';
import {
  CHURCH_PHOTOS_2026,
  getPhotosByCategory,
  loadFullGallery2026,
  type ChurchPhoto2026,
} from '../../data/churchPhotos2026';

function selectSundaySchoolPhotos(source: ChurchPhoto2026[]): ChurchPhoto2026[] {
  const pickThree = (slug: string) => {
    const items = getPhotosByCategory(slug, source);
    const landscape = items.filter((photo) => photo.width >= photo.height);
    const rest = items.filter((photo) => photo.width < photo.height);
    return [...landscape, ...rest].slice(0, 3);
  };
  return [...pickThree('escuela-biblica-vacacional'), ...pickThree('ascenso-cadetes')];
}

interface UnlockedBadgeRow {
  badge_id: string;
}

const SundaySchool = () => {
  const { user } = useAuthStore();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [key, setKey] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState<ChurchPhoto2026[]>(() =>
    selectSundaySchoolPhotos(CHURCH_PHOTOS_2026),
  );

  useEffect(() => {
    let cancelled = false;
    void loadFullGallery2026().then((fullList) => {
      if (!cancelled) {
        setGalleryPhotos(selectSundaySchoolPhotos(fullList));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: badgesData, error: badgesError } = await supabase
        .from('badges')
        .select('*')
        .order('created_at', { ascending: true });

      if (badgesError) throw badgesError;
      setBadges(badgesData || []);

      if (user) {
        const { data: unlockedData, error: unlockedError } = await supabase
          .from('user_badges')
          .select('badge_id')
          .eq('user_id', user.id);

        if (unlockedError) throw unlockedError;
        setUnlockedBadgeIds(unlockedData ? (unlockedData as UnlockedBadgeRow[]).map((ub) => ub.badge_id) : []);
      } else {
        setUnlockedBadgeIds([]);
      }
    } catch (err) {
      console.error('Error fetching Sunday School data:', err);
      toast.error('Error al cargar insignias');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchData]);

  useEffect(() => {
    const handleGameMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'GAME_COMPLETE') {
        const badgeName = event.data.badgeName || 'Campeón Dominical';
        
        if (!user) {
          toast.warning('¡Lección completada! Inicia sesión para guardar tu progreso e insignia.', { duration: 5000 });
          return;
        }

        try {
          const { data: badgeData, error: badgeFindError } = await supabase
            .from('badges')
            .select('id')
            .eq('name', badgeName)
            .single();

          if (badgeFindError || !badgeData) return;

          if (unlockedBadgeIds.includes(badgeData.id)) {
            toast.info('Ya tienes esta insignia desbloqueada.');
            return;
          }

          const { data, error: functionError } = await supabase.functions.invoke('gamify', {
            body: { action: 'complete_sunday_school', badgeName: badgeName },
          });

          if (functionError) throw functionError;

          if (data?.newlyUnlocked) {
            toast.success(`🎉 ¡Felicidades! Has desbloqueado la insignia: ${badgeName}`, { duration: 6000 });
          } else {
            toast.info('Ya tienes esta insignia desbloqueada.');
          }
          
          fetchData();
        } catch (err) {
          console.error('Error unlocking badge:', err);
          toast.error('No se pudo guardar tu insignia.');
        }
      }
    };

    window.addEventListener('message', handleGameMessage);
    return () => window.removeEventListener('message', handleGameMessage);
  }, [fetchData, user, unlockedBadgeIds]);

  const reloadGame = () => {
    setKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/20 to-white dark:from-slate-950 dark:to-slate-950 py-12 px-4">
      <AnimeFadeUp delay={100} duration={800} className="max-w-6xl mx-auto space-y-10">
        
        {/* Banner */}
        <div id="sunday_hero" className="bg-gradient-to-r from-amber-700 via-amber-800 to-yellow-900 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden scroll-mt-28">
          <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 flex items-center justify-center pointer-events-none">
            <GraduationCap size={220} />
          </div>
          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              Discipulado Interactivo
            </span>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mt-2">Escuela Dominical Virtual</h1>
            <p className="text-amber-100 text-base md:text-lg leading-relaxed font-light">
              ¡Aprende la palabra de Dios jugando! Resuelve trivias, completa desafíos y haz un seguimiento de tus logros. Desbloquea insignias que reflejan tu crecimiento espiritual.
            </p>

            {/* PRE-CHECK-IN ACTION BUTTON */}
            <div className="pt-2">
              <button
                onClick={() => {
                  const code = `KIDS-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
                  toast.success(`🎉 Pre-Check-In Creado. Código de seguridad para tu hijo: ${code}`, { duration: 8000 });
                }}
                className="px-6 py-3 bg-amber-400 text-slate-950 font-bold rounded-2xl text-xs flex items-center gap-2 hover:bg-amber-300 transition shadow-lg cursor-pointer"
              >
                <ShieldCheck size={18} />
                Generar Pre-Check-in de Mi Hijo (Evita Filas el Domingo)
              </button>
            </div>
          </div>
        </div>

        {/* Layout Grid */}
        <div id="sunday_classes" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start scroll-mt-28">
          
          {/* WebGL Game Simulator Panel */}
          <div id="sunday_materials" className="lg:col-span-2 space-y-4 scroll-mt-28">
            <AnimeZoomIn delay={200} duration={600}>
              <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
                <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Gamepad2 size={20} />
                    <span className="font-semibold text-sm tracking-wider uppercase">Simulador WebGL</span>
                  </div>
                  <button
                    onClick={reloadGame}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors"
                  >
                    <RefreshCw size={12} />
                    Reiniciar
                  </button>
                </div>

                {/* Game Viewport Container */}
                <div className="relative aspect-video w-full bg-slate-950">
                  <iframe
                    key={key}
                    src="/webgl-mock/index.html"
                    className="w-full h-full border-none"
                    title="WebGL Biblical Game"
                  />
                </div>
              </div>
            </AnimeZoomIn>
            
            <p className="text-xs text-gray-400 text-center italic">
              * Completa el minijuego de trivia arriba para reclamar la insignia de Escuela Dominical automáticamente.
            </p>
          </div>

          {/* Badges sidebar */}
          <div id="sunday_register" className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-150 dark:border-white/10 p-6 md:p-8 shadow-sm space-y-6 scroll-mt-28">
            <div className="flex items-center gap-2 border-b border-gray-100 dark:border-white/10 pb-4">
              <Award className="text-amber-600 dark:text-amber-500" size={24} />
              <h2 className="text-xl font-serif font-bold text-gray-800 dark:text-white">Tus Logros e Insignias</h2>
            </div>

            {!user && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/40 rounded-xl p-4 flex gap-3 text-amber-800 dark:text-amber-300">
                <AlertTriangle className="shrink-0" size={20} />
                <div className="text-xs space-y-1">
                  <span className="font-bold">Modo Invitado</span>
                  <p>Inicia sesión con tu cuenta para desbloquear insignias y guardar tu progreso de Escuela Dominical.</p>
                </div>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center items-center py-10">
                <RefreshCw className="animate-spin text-amber-600" size={24} />
              </div>
            ) : (
              <div className="space-y-4">
                {badges.map((badge) => {
                  const isUnlocked = unlockedBadgeIds.includes(badge.id);
                  return (
                    <AnimePulseHover key={badge.id}>
                      <div
                        className={`flex gap-4 p-4 rounded-xl border transition-all ${
                          isUnlocked
                            ? 'bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800/40 shadow-xs'
                            : 'bg-gray-50 border-gray-150 dark:bg-slate-800/50 dark:border-white/10 opacity-70'
                        }`}
                      >
                        <div className="relative shrink-0">
                          {badge.image_url ? <img loading="lazy" src={badge.image_url} alt={badge.name} onError={(event) => { event.currentTarget.style.display = 'none'; }} className={`w-14 h-14 rounded-xl object-cover border-2 shadow-xs ${isUnlocked ? 'border-amber-400 grayscale-0' : 'border-gray-300 dark:border-slate-700 grayscale'}`} /> : <div aria-hidden="true" className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 bg-amber-50 text-amber-500 shadow-xs dark:bg-amber-950/30 ${isUnlocked ? 'border-amber-400' : 'border-gray-300 dark:border-slate-700 grayscale'}`}><ShieldCheck size={22} /></div>}
                          <div className="absolute -bottom-1 -right-1">
                            {isUnlocked ? (
                              <div className="bg-green-600 text-white rounded-full p-0.5 border border-white dark:border-slate-900">
                                <ShieldCheck size={14} />
                              </div>
                            ) : (
                              <div className="bg-gray-400 text-white rounded-full p-0.5 border border-white dark:border-slate-900">
                                <Lock size={14} />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <h3 className="font-bold text-sm text-gray-800 dark:text-white flex items-center gap-1.5">
                            {badge.name}
                            {isUnlocked && (
                              <span className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold px-1.5 py-0.5 rounded-full uppercase">
                                Ganado
                              </span>
                            )}
                          </h3>
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-normal">{badge.description}</p>
                        </div>
                      </div>
                    </AnimePulseHover>
                  );
                })}

                {badges.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-6">No hay insignias creadas todavía.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Real 2026 Photos: Escuela Bíblica Vacacional & Ascenso de Cadetes */}
        {galleryPhotos.length > 0 && (
          <section
            aria-labelledby="sunday-photos-title"
            className="border-t border-slate-200/80 pt-10 dark:border-white/10"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9D660E] dark:text-[#C79D3F]">
                  Niñez y formación · 2026
                </p>
                <h2
                  id="sunday-photos-title"
                  className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#1E3A8A] dark:text-white sm:text-3xl"
                >
                  Así aprendemos juntos en la iglesia
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Momentos de la Escuela Bíblica Vacacional y el Ascenso de Cadetes 2026.
                </p>
              </div>
              <Link
                to="/galeria-2026?categoria=escuela-biblica-vacacional"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-[#1E3A8A]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#1E3A8A] transition hover:border-[#C79D3F] hover:bg-[#1E3A8A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:border-[#C79D3F]/30 dark:bg-slate-900 dark:text-[#EECF92] dark:hover:border-[#C79D3F] dark:hover:bg-[#C79D3F] dark:hover:text-slate-950 dark:focus-visible:ring-[#C79D3F] sm:self-auto"
              >
                Ver en Galería 2026 <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleryPhotos.map((photo) => (
                <figure key={photo.id} className="group">
                  <Link
                    to={`/galeria-2026?categoria=${encodeURIComponent(photo.categorySlug)}`}
                    className="block aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:border-white/10 dark:bg-slate-900 dark:focus-visible:ring-[#C79D3F]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_25%] transition-transform duration-500 motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </Link>
                  <figcaption className="mt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9D660E] dark:text-[#C79D3F]">
                      {photo.category}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {photo.caption}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </AnimeFadeUp>
    </div>
  );
};

export default SundaySchool;
