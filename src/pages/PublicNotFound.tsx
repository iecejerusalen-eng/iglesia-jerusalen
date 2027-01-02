import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function PublicNotFound() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Página no encontrada | Iglesia Jerusalén';
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !robots;
    const prevContent = robots?.content ?? '';
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
    return () => {
      document.title = prevTitle;
      if (created && robots?.parentNode) {
        robots.parentNode.removeChild(robots);
      } else if (robots) {
        robots.content = prevContent;
      }
    };
  }, []);

  return (
    <section
      aria-labelledby="public-404-title"
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-4 py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]"
      />
      <div className="w-full max-w-lg rounded-3xl border border-white/70 bg-white/75 p-8 text-center shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          Error 404
        </p>
        <h1
          id="public-404-title"
          className="mt-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white"
        >
          No encontramos esta página
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          El enlace puede haber cambiado o no estar disponible. Puedes volver al inicio o explorar
          nuestra comunidad.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Home size={16} aria-hidden="true" />
            Ir al inicio
          </Link>
          <Link
            to="/nosotros"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            <Compass size={16} aria-hidden="true" />
            Conócenos
          </Link>
        </div>
      </div>
    </section>
  );
}
