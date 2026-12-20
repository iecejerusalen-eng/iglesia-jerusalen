import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const InkBackground = lazy(() => import('@/components/kokonutui/ink-background'));

function StaticHeading() {
  return (
    <h2 className="grid h-full place-items-center text-center font-serif text-2xl font-bold tracking-tight text-slate-950 dark:text-white md:text-3xl">
      Vida de la iglesia
    </h2>
  );
}

export function LifeInkHeading() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const heading = root.current;
    if (!heading) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = window.matchMedia('(max-width: 760px)');
    let frame = 0;
    let visible = false;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const planet = document.querySelector('.home-donations .milagro');
        const bounds = planet?.getBoundingClientRect();
        const planetVisible = bounds && bounds.bottom > 0 && bounds.top < window.innerHeight;
        setActive(Boolean(
          visible &&
          heading.clientWidth >= 2 &&
          heading.clientHeight >= 2 &&
          !document.hidden &&
          !reduceMotion.matches &&
          !(mobile.matches && planetVisible)
        ));
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(heading);
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(heading);
    document.addEventListener('visibilitychange', update);
    reduceMotion.addEventListener('change', update);
    mobile.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('scroll', update, { passive: true });

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', update);
      reduceMotion.removeEventListener('change', update);
      mobile.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <div ref={root} className="h-12 w-[min(100%,17rem)] shrink-0 overflow-hidden rounded-xl bg-slate-50 font-serif dark:bg-slate-900 md:h-14 md:w-[21rem]">
      {active ? (
        <Suspense fallback={<StaticHeading />}>
          <InkBackground compact text="Vida de la iglesia" accent="#3467a7" className="font-serif">
            {null}
          </InkBackground>
        </Suspense>
      ) : <StaticHeading />}
    </div>
  );
}
