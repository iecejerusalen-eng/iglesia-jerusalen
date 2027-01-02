import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Palette, Layout, Settings, Bell, Layers } from 'lucide-react';

import AppearanceTab from './tabs/AppearanceTab';
import ColorsTab from './tabs/ColorsTab';
import NavigationTab from './tabs/NavigationTab';
import NotificationsTab from './tabs/NotificationsTab';
import GlobalEffectsTab from './tabs/GlobalEffectsTab';

import { AnimeFadeUp } from '../../../components/animations/AnimeWrappers';
import AdminHeader from '../../../components/admin/AdminHeader';

const TABS = [
  { id: 'appearance', label: 'Tema Visual', desc: 'Identidad y modo claro/oscuro', icon: Settings },
  { id: 'colors', label: 'Colores de Acento', desc: 'Paleta y énfasis de marca', icon: Palette },
  { id: 'navigation', label: 'Diseño de Barra', desc: 'Estilo y orden del menú', icon: Layout },
  { id: 'notifications', label: 'Notificaciones', desc: 'Avisos y alertas del panel', icon: Bell },
  { id: 'effects', label: 'Efectos Globales', desc: 'Movimiento y transiciones', icon: Layers },
] as const;

type TabId = typeof TABS[number]['id'];

interface AdminSettingsProps {
  /** Cuando se renderiza dentro de SettingsManager, oculta el encabezado y halo duplicados. */
  embedded?: boolean;
}

const AdminSettings = ({ embedded = false }: AdminSettingsProps = {}) => {
  const [activeTab, setActiveTab] = useState<TabId>('appearance');
  const activeTabMeta = TABS.find((t) => t.id === activeTab);

  return (
    <AnimeFadeUp className={embedded ? 'space-y-6' : 'relative max-w-6xl space-y-6'}>
      {!embedded && (
        <>
          <div
            className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]"
            aria-hidden="true"
          />

          <AdminHeader
            eyebrow="Personalización"
            title="Apariencia y preferencias"
            description="Personaliza la identidad pública de la iglesia y la forma en que trabajas dentro del panel."
          />
        </>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar / Menu for Tabs (horizontal on mobile, vertical on desktop) */}
        <aside className="h-fit rounded-3xl border border-white/70 bg-white/70 p-3 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 lg:col-span-1 lg:p-4">
          <h2 className="mb-2 hidden px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 lg:mb-3 lg:block">
            Categorías
          </h2>
          <div
            role="tablist"
            aria-label="Categorías de apariencia"
            className="flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  id={`appearance-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`appearance-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 lg:w-full lg:gap-3 ${
                    isActive
                      ? 'border-blue-500/30 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-950/20'
                      : 'border-transparent text-slate-700 hover:border-white/70 hover:bg-white/70 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white'
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl transition ${
                      isActive
                        ? 'bg-white/20 text-amber-300'
                        : 'bg-slate-500/10 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold leading-tight">{tab.label}</p>
                    <p className={`hidden truncate text-[11px] lg:block ${isActive ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
                      {tab.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Tab Content Area */}
        <section
          id={`appearance-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`appearance-tab-${activeTab}`}
          aria-label={activeTabMeta?.label}
          className="min-h-[420px] rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 sm:p-8 lg:col-span-3"
        >
          <AnimatePresence mode="wait">
            {activeTab === 'appearance' && <AppearanceTab key="appearance" />}
            {activeTab === 'colors' && <ColorsTab key="colors" />}
            {activeTab === 'navigation' && <NavigationTab key="navigation" />}
            {activeTab === 'notifications' && <NotificationsTab key="notifications" />}
            {activeTab === 'effects' && <GlobalEffectsTab key="effects" />}
          </AnimatePresence>
        </section>
      </div>
    </AnimeFadeUp>
  );
};

export default AdminSettings;
