import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';

export function AppLoadingFallback(): ReactElement {
  const [showRetry, setShowRetry] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setShowRetry(true), 10_000);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
      data-testid="app-loading-fallback"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <p
          aria-atomic="true"
          aria-live="polite"
          className="text-base font-semibold"
          role="status"
        >
          {showRetry ? 'La página está tardando más de lo esperado.' : 'Cargando Iglesia Jerusalén'}
        </p>
        {showRetry && (
          <div className="mt-4 space-y-4">
            <button
              className="min-h-11 rounded-xl bg-blue-900 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              onClick={() => window.location.reload()}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
