import { lazy, Suspense, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Component as ComponentIcon, Loader2, Palette, Sparkles, Wand2 } from 'lucide-react';
import AdminHeader from '../../components/admin/AdminHeader';
import { AdminErrorState } from '../../components/admin/AdminState';
import { usePermissions } from '../../hooks/usePermissions';
import { adminRadialBackdropClass, glassPanelClass } from '../../lib/adminUi';

const DesignCatalog = lazy(() => import('./DesignCatalog'));
const ComponentLibrary = lazy(() => import('./ComponentLibrary'));
const ComponentStylesManager = lazy(() => import('./ComponentStylesManager'));
const AnimationCatalog = lazy(() => import('./AnimationCatalog'));

type StudioTabId = 'tokens' | 'componentes' | 'botones' | 'animaciones';

const STUDIO_TABS: Array<{
  id: StudioTabId;
  label: string;
  desc: string;
  permission: 'design' | 'components' | 'button_studio' | 'animations';
  icon: typeof Palette;
}> = [
  { id: 'tokens', label: 'Tokens y Estilos', desc: 'Colores, tipografía y guía', permission: 'design', icon: Palette },
  { id: 'componentes', label: 'Componentes UI', desc: 'Biblioteca interactiva', permission: 'components', icon: ComponentIcon },
  { id: 'botones', label: 'Botones & Glass', desc: 'Variantes y acabados', permission: 'button_studio', icon: Wand2 },
  { id: 'animaciones', label: 'Animaciones', desc: 'Catálogo de transiciones', permission: 'animations', icon: Sparkles },
];

export default function DesignStudioHub() {
  const { hasPermission } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();

  const visibleTabs = useMemo(
    () => STUDIO_TABS.filter((tab) => hasPermission(tab.permission, 'view')),
    [hasPermission],
  );

  const requestedTab = searchParams.get('tab') as StudioTabId | null;
  const activeTab = useMemo<StudioTabId | null>(() => {
    if (visibleTabs.length === 0) return null;
    if (requestedTab && visibleTabs.some((tab) => tab.id === requestedTab)) return requestedTab;
    return visibleTabs[0].id;
  }, [requestedTab, visibleTabs]);

  const setActiveTab = (tabId: StudioTabId) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (visibleTabs.length === 0) return;
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % visibleTabs.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + visibleTabs.length) % visibleTabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = visibleTabs.length - 1;
    if (nextIdx !== null) {
      event.preventDefault();
      const target = visibleTabs[nextIdx];
      setActiveTab(target.id);
      document.getElementById(`studio-tab-${target.id}`)?.focus();
    }
  };

  if (!activeTab) {
    return (
      <div className="relative space-y-6">
        <div className={adminRadialBackdropClass} aria-hidden="true" />
        <AdminHeader
          eyebrow="Sistema de diseño"
          title="Estudio de Diseño"
          description="Tokens, componentes UI, botones Glassmorphism y catálogo de animaciones en un solo lugar."
        />
        <AdminErrorState description="No tienes permisos para ver ninguna pestaña del Estudio de Diseño." />
      </div>
    );
  }

  const activeMeta = visibleTabs.find((tab) => tab.id === activeTab);

  return (
    <div className="relative space-y-6">
      <div className={adminRadialBackdropClass} aria-hidden="true" />

      <AdminHeader
        eyebrow="Sistema de diseño"
        title="Estudio de Diseño"
        description="Tokens, componentes UI, botones Glassmorphism y catálogo de animaciones reunidos en un único espacio."
      />

      <div className={`${glassPanelClass} p-2`}>
        <div
          role="tablist"
          aria-label="Secciones del Estudio de Diseño"
          className="flex flex-wrap gap-1.5"
        >
          {visibleTabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`studio-tab-${tab.id}`}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                aria-controls={`studio-panel-${tab.id}`}
                title={tab.desc}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, idx)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-950/20'
                    : 'text-slate-700 hover:bg-slate-500/10 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                <Icon size={16} aria-hidden="true" className={isActive ? 'text-amber-300' : 'text-slate-500 dark:text-slate-400'} />
                <span className="text-xs font-black uppercase tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section
        id={`studio-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`studio-tab-${activeTab}`}
        className="min-h-[420px]"
      >
        <Suspense
          fallback={
            <div role="status" aria-live="polite" aria-busy="true" className={`${glassPanelClass} flex min-h-[320px] items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300`}>
              <Loader2 className="animate-spin text-blue-600" size={20} aria-hidden="true" />
              Cargando {activeMeta?.label ?? 'sección'}…
            </div>
          }
        >
          {activeTab === 'tokens' && <DesignCatalog />}
          {activeTab === 'componentes' && <ComponentLibrary />}
          {activeTab === 'botones' && <ComponentStylesManager />}
          {activeTab === 'animaciones' && <AnimationCatalog />}
        </Suspense>
      </section>
    </div>
  );
}
