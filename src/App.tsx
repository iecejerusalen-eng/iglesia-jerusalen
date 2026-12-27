import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { GlobalErrorBoundary, RouteErrorBoundary } from './components/common/ErrorBoundary';
import { AppLoadingFallback } from './components/common/AppLoadingFallback';
const GlobalPointer = lazy(() => import('./components/common/GlobalPointer').then(module => ({ default: module.GlobalPointer })));
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import UnsavedNavigationGuard from './components/admin/UnsavedNavigationGuard';
import { useAuthStore } from './store/useAuthStore';
import { Toaster as SonnerToaster } from 'sonner';
import ScrollToTop from './components/common/ScrollToTop';
import { useConfirmStore } from './store/useConfirmStore';
const ConfirmDialog = lazy(() => import('./components/common/ConfirmDialog'));
import AppRouter from './routes/AppRouter';

// Heavy modals — lazy loaded so they don't block the initial bundle
const CRMRegistrationPrompt = lazy(() => import('./components/common/CRMRegistrationPrompt'));
const BirthdayCelebrationModal = lazy(() => import('./components/common/BirthdayCelebrationModal'));

import { supabase } from './config/supabase';
import { initLocalDatabase } from './config/localDb';
import { usePluginStore } from './store/usePluginStore';
import { useSiteFeatureVisibilityStore } from './store/useSiteFeatureVisibilityStore';
import { useSearchStore } from './store/useSearchStore';

const GlobalContextMenu = lazy(() => import('./components/common/GlobalContextMenu'));
const GlobalToolbox = lazy(() => import('./components/common/GlobalToolbox'));
const MobileRefreshButton = lazy(() => import('./components/common/MobileRefreshButton'));
import { I18nProvider } from './i18n/i18nContext';
const SearchPalette = lazy(() => import('./components/public/SearchPalette'));
function SearchPaletteGate() {
  const isOpen = useSearchStore((state) => state.isOpen);
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        useSearchStore.getState().toggle();
      }
    };
    const open = () => useSearchStore.getState().open();
    const openEvents = ['open-command-palette', 'search:open', 'admin-command-menu:open'];
    document.addEventListener('keydown', handleShortcut);
    openEvents.forEach((event) => window.addEventListener(event, open));
    return () => {
      document.removeEventListener('keydown', handleShortcut);
      openEvents.forEach((event) => window.removeEventListener(event, open));
    };
  }, []);
  return isOpen ? <SearchPalette /> : null;
}

function ConfirmDialogGate() {
  const isOpen = useConfirmStore((state) => state.isOpen);
  const hasOpened = useRef(false);
  if (isOpen) hasOpened.current = true;
  return hasOpened.current ? <Suspense fallback={<p role="status" className="fixed bottom-4 left-4 z-[9999] rounded-lg bg-slate-900 px-4 py-2 text-white">Cargando confirmación…</p>}><ConfirmDialog /></Suspense> : null;
}

function AccountPrompts() {
  const user = useAuthStore((state) => state.user);
  return user ? <>
    <Suspense fallback={null}><CRMRegistrationPrompt /></Suspense>
    <Suspense fallback={null}><BirthdayCelebrationModal /></Suspense>
  </> : null;
}

function GlobalToolboxGate() {
  const enabled = useSiteFeatureVisibilityStore((state) => state.visibility.toolbox);
  const wasEnabled = useRef(false);
  useEffect(() => {
    if (enabled) { wasEnabled.current = true; return; }
    if (!wasEnabled.current) return;
    wasEnabled.current = false;
    void import('./store/useToolboxStore').then(({ useToolboxStore }) => {
      if (useSiteFeatureVisibilityStore.getState().visibility.toolbox) return;
      const toolbox = useToolboxStore.getState();
      toolbox.setPlaying(false);
      toolbox.setTimerIsRunning(false);
      toolbox.setActivePanel('hub');
      toolbox.close();
    });
  }, [enabled]);
  return enabled ? <GlobalToolbox /> : null;
}

function PointerGate() {
  const query = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
  const [enabled, setEnabled] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return enabled ? <Suspense fallback={null}><GlobalPointer /></Suspense> : null;
}
const router = createBrowserRouter([{
  path: '*',
  errorElement: <RouteErrorBoundary />,
  element: (
    <Suspense fallback={<AppLoadingFallback />}>
    <GlobalContextMenu>
      <ScrollToTop />
      <UnsavedNavigationGuard />
      <Suspense fallback={<AppLoadingFallback />}><AppRouter /></Suspense>
      <Suspense fallback={null}><SearchPaletteGate /></Suspense>
      <AccountPrompts />
      <Suspense fallback={null}><GlobalToolboxGate /></Suspense>
      <Suspense fallback={null}><MobileRefreshButton /></Suspense>
    </GlobalContextMenu>
    </Suspense>
  ),
}]);

export default function App() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const loadSiteVisibility = useSiteFeatureVisibilityStore((state) => state.load);

  useEffect(() => {
    // 1. Iniciar autenticación
    initializeAuth();
    void loadSiteVisibility();

    // 2. Cargar plugins activos (almacenamiento en caché)
    const deferredStartup = window.setTimeout(() => {
      void usePluginStore.getState().fetchPlugins();
      void initLocalDatabase().catch((err) =>
        console.warn('Advertencia al inicializar la BD local:', err)
      );
    }, 1200);

    return () => window.clearTimeout(deferredStartup);
  }, [initializeAuth, loadSiteVisibility]);

  useEffect(() => {
    const updateFavicon = async () => {
      try {
        const { data, error } = await supabase
          .from('church_settings')
          .select('logo_url')
          .limit(1)
          .maybeSingle();

        if (error) {
          console.warn('No fue posible cargar el favicon desde church_settings.', error);
          return;
        }

        if (data?.logo_url) {
          let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
          if (!link) {
            link = document.createElement('link');
            link.rel = 'shortcut icon';
            document.getElementsByTagName('head')[0].appendChild(link);
          }
          link.href = data.logo_url;
        }
      } catch (error) {
        console.warn('Falló la actualización dinámica del favicon.', error);
      }
    };

    const timer = setTimeout(() => {
      updateFavicon();
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <I18nProvider>
      <HelmetProvider>
        <PointerGate />
        <GlobalErrorBoundary>
          <SonnerToaster
            position="bottom-center"
            offset={48}
            theme="dark"
            toastOptions={{
              duration: 4000,
            }}
          />
          <ConfirmDialogGate />
          <RouterProvider router={router}/>
        </GlobalErrorBoundary>
      </HelmetProvider>
    </I18nProvider>
  );
}
