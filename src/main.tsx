import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { setWorkerUrl } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import './index.css'
import App from './App.tsx'
import FinanceSessionPrivacy from './features/finance/FinanceSessionPrivacy'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() => import('@tanstack/react-query-devtools').then((module) => ({ default: module.ReactQueryDevtools })))
  : null;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30, // 30 minutos de retención en memoria
      refetchOnWindowFocus: false,
    },
  },
})

import { Analytics } from "@vercel/analytics/react";

// Register after the initial page has loaded so the PWA does not block rendering.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const registerServiceWorker = () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((error: unknown) => {
      console.warn('No se pudo registrar la aplicación sin conexión.', error)
    })
  }
  const scheduleRegistration = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(registerServiceWorker, { timeout: 5000 })
    } else {
      window.setTimeout(registerServiceWorker, 1000)
    }
  }
  if (document.readyState === 'complete') scheduleRegistration()
  else window.addEventListener('load', scheduleRegistration, { once: true })
}

setWorkerUrl(maplibreWorkerUrl)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <FinanceSessionPrivacy />
      <App />
      {window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1' && <Analytics />}
      {ReactQueryDevtools && (
        <Suspense fallback={null}>
          <ReactQueryDevtools initialIsOpen={false} />
        </Suspense>
      )}
    </QueryClientProvider>
  </StrictMode>,
)
