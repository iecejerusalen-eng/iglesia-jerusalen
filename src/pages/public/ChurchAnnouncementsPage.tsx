import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Megaphone, RefreshCw } from 'lucide-react';
import { fetchPublicChurchAnnouncements } from '../../features/announcements/service';
import { AnnouncementCard } from '../../features/announcements/components/ChurchAnnouncementsSection';
import type { ChurchAnnouncement } from '../../features/announcements/types';

export default function ChurchAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<ChurchAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPublicChurchAnnouncements(12);
      setAnnouncements(data);
    } catch (loadError) {
      console.error('No se pudieron cargar los anuncios de la iglesia:', loadError);
      setError('No pudimos cargar los anuncios en este momento.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <main className="min-h-screen bg-slate-50 pb-24 text-slate-950 dark:bg-[#030817] dark:text-white">
      <section className="relative isolate overflow-hidden bg-[#07132f] px-4 pb-16 pt-20 text-white sm:px-6 lg:px-8">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" aria-hidden="true" />
        <div id="announcements_hero" className="relative mx-auto max-w-7xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-xs font-black uppercase tracking-[.2em] text-amber-200"><Megaphone size={14} /> Iglesia Jerusalén</span>
          <h1 className="mt-6 max-w-3xl font-serif text-4xl font-black leading-tight sm:text-6xl">Anuncios importantes</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">Comunicados oficiales, actividades especiales y oportunidades para servir juntos como iglesia.</p>
        </div>
      </section>
      <section id="announcements_list" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {error && <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"><span>{error}</span><button type="button" onClick={() => { void load(); }} className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-3 py-2 text-xs font-bold text-white"><RefreshCw size={14} /> Reintentar</button></div>}
        {loading ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[28rem] animate-pulse rounded-[1.6rem] bg-slate-200 dark:bg-white/5" />)}</div> : announcements.length > 0 ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{announcements.map((announcement) => <AnnouncementCard key={announcement.id} announcement={announcement} headingLevel={2} />)}</div> : <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/60 p-14 text-center text-slate-600 dark:border-white/15 dark:bg-white/5">Todavía no hay anuncios publicados.</div>}

        <aside aria-labelledby="announcements-gallery-cta" className="mt-12 rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E3A8A] dark:text-[#C79D3F]">
                <Camera size={14} aria-hidden="true" /> Archivo visual 2026
              </p>
              <h2 id="announcements-gallery-cta" className="font-serif text-2xl font-black text-slate-950 dark:text-white">
                Memoria Fotográfica de Eventos 2026
              </h2>
              <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Revive los momentos más significativos de nuestros cultos, aniversarios, retiros y actividades en comunidad.
              </p>
            </div>
            <Link
              to="/eventos#memoria-fotografica-2026"
              className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1E3A8A] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:bg-[#C79D3F] dark:text-slate-950 dark:hover:bg-amber-400 dark:focus-visible:ring-[#C79D3F]"
            >
              Explorar galería 2026
              <ArrowRight size={16} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
}
