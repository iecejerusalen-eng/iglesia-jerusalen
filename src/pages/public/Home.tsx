import { useCallback, useEffect, useState } from 'react';
import { useHomeData } from '../../features/home/hooks/useHomeData';
import '../../features/home/components/homeEditorial.css';
import { HeroSection } from '../../features/home/components/HeroSection';
import { HomeVisitQuickAccess } from '../../features/home/components/HomeVisitQuickAccess';
import { HomeAtmosphere } from '../../features/home/components/HomeAtmosphere';
import { ChurchWelcome3D } from '../../features/home/components/ChurchWelcome3D';
import AnniversaryHomeBanner from '../../features/anniversary/components/AnniversaryHomeBanner';

type LowerContent = typeof import('./HomeLowerContent');

export default function Home() {
  const [mobileWelcome, setMobileWelcome] = useState<HTMLDivElement | null>(null);
  const [lower, setLower] = useState<LowerContent | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const data = useHomeData(Boolean(lower));
  const loadContent = useCallback(() => {
    if (lower || loading) return;
    setLoading(true);
    setLoadFailed(false);
    void import('./HomeLowerContent').then(setLower).catch((error: unknown) => {
      console.warn('No se pudieron cargar las secciones de inicio.', error);
      setLoadFailed(true);
    }).finally(() => setLoading(false));
  }, [lower, loading]);
  useEffect(() => {
    window.scrollTo(0, 0);
    let idle: number | undefined;
    let timer: number | undefined;
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(loadContent, { timeout: 1500 });
      else timer = window.setTimeout(loadContent, 0);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    window.addEventListener('scroll', loadContent, { passive: true, once: true });
    return () => {
      window.removeEventListener('load', schedule);
      window.removeEventListener('scroll', loadContent);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [loadContent]);
  useEffect(() => {
    if (!lower || !window.location.hash) return;
    let target = '';
    try { target = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
    const frame = window.requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [lower]);
  return <>
    <ChurchWelcome3D mobileHost={mobileWelcome} />
    <div id="inicio" onFocusCapture={loadContent} onPointerDownCapture={loadContent} className="ij-home relative isolate min-h-screen space-y-20 overflow-hidden bg-slate-50 pb-24 transition-colors dark:bg-slate-950 md:space-y-24">
      <HomeAtmosphere />
      <AnniversaryHomeBanner />
      {data.sections.map(section => section.id === 'home_hero' && section.section_type === 'custom'
        ? <div key={section.id} id={section.id} className="flex flex-col">
            <HeroSection sectionData={section} />
            <HomeVisitQuickAccess schedules={data.schedules} loading={data.loadingSchedules} error={data.schedulesError} />
            <div ref={setMobileWelcome} className="empty:hidden md:hidden" />
            {lower && <lower.HomeLowerSection section={section} data={data} />}
          </div>
        : lower && <div key={section.id} className="home-deferred-section"><lower.HomeLowerSection section={section} data={data} /></div>)}
      {lower && <lower.HomeLowerFooter data={data} />}
      {loadFailed && <p role="status" className="mx-auto max-w-4xl px-4 text-center">No se pudieron cargar las demás secciones. <button type="button" onClick={loadContent} className="font-bold underline">Reintentar</button></p>}
    </div>
  </>;
}
