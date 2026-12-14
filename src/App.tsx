import { useEffect, lazy, Suspense } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { GlobalErrorBoundary, RouteErrorBoundary } from './components/common/ErrorBoundary';
import { AppLoadingFallback } from './components/common/AppLoadingFallback';
import { GlobalPointer } from './components/common/GlobalPointer';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import UnsavedNavigationGuard from './components/admin/UnsavedNavigationGuard';
import { useAuthStore } from './store/useAuthStore';
import { Toaster as SonnerToaster } from 'sonner';
import ScrollToTop from './components/common/ScrollToTop';
import ConfirmDialog from './components/common/ConfirmDialog';
import AppRouter from './routes/AppRouter';

// Heavy modals — lazy loaded so they don't block the initial bundle
const CRMRegistrationPrompt = lazy(() => import('./components/common/CRMRegistrationPrompt'));
const BirthdayCelebrationModal = lazy(() => import('./components/common/BirthdayCelebrationModal'));

import { supabase } from './config/supabase';
import { initLocalDatabase } from './config/localDb';
import { usePluginStore } from './store/usePluginStore';
import { useSiteFeatureVisibilityStore } from './store/useSiteFeatureVisibilityStore';
import { useToolboxStore } from './store/useToolboxStore';

const GlobalContextMenu = lazy(() => import('./components/common/GlobalContextMenu'));
const GlobalToolbox = lazy(() => import('./components/common/GlobalToolbox'));
const MobileRefreshButton = lazy(() => import('./components/common/MobileRefreshButton'));
import { I18nProvider } from './i18n/i18nContext';
const SearchPalette = lazy(() => import('./components/public/SearchPalette'));
function GlobalToolboxGate() {
  const enabled = useSiteFeatureVisibilityStore((state) => state.visibility.toolbox);
  useEffect(() => {
    if (enabled) return;
    const toolbox = useToolboxStore.getState();
    toolbox.setPlaying(false);
    toolbox.setTimerIsRunning(false);
    toolbox.setActivePanel('hub');
    toolbox.close();
  }, [enabled]);
  return enabled ? <GlobalToolbox /> : null;
}
const router=createBrowserRouter([{path:'*',errorElement:<RouteErrorBoundary/>,element:<Suspense fallback={<AppLoadingFallback/>}><GlobalContextMenu><ScrollToTop/><UnsavedNavigationGuard/><SearchPalette/><CRMRegistrationPrompt/><BirthdayCelebrationModal/><AppRouter/><GlobalToolboxGate/><MobileRefreshButton/></GlobalContextMenu></Suspense>}]);

export default function App() {
  const { initializeAuth } = useAuthStore();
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
        <GlobalPointer />
        <GlobalErrorBoundary>
          <SonnerToaster
            position="bottom-center"
            offset={48}
            theme="dark"
            toastOptions={{
              duration: 4000,
            }}
          />
          <ConfirmDialog />
          <RouterProvider router={router}/>
        </GlobalErrorBoundary>
      </HelmetProvider>
    </I18nProvider>
  );
}
