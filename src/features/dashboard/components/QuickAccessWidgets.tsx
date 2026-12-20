import { useMemo, useState } from 'react';
import { ChevronDown, ExternalLink, LayoutGrid, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ADMIN_MODULES, getAdminModulePermission } from '../../../config/adminModules';
import { usePermissions } from '../../../hooks/usePermissions';
import WidgetGrid, { type WidgetGridItem, type WidgetLayoutItem } from './KokonutWidgetGrid';

const preferredIds = ['members', 'programs', 'notifications', 'editorial', 'analytics', 'settings'];

function readLayout(key: string): WidgetLayoutItem[] | undefined {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!Array.isArray(value)) return undefined;
    return value.filter((entry): entry is WidgetLayoutItem =>
      entry && typeof entry.id === 'string' && Number.isFinite(entry.span));
  } catch {
    return undefined;
  }
}

export function QuickAccessWidgets({ userId }: { userId?: string }) {
  const { hasPermission } = usePermissions();
  const storageKey = userId ? `dashboard-quick-widgets:v1:${userId}` : undefined;
  const [open, setOpen] = useState(true);
  const [layout, setLayout] = useState<WidgetLayoutItem[] | undefined>(() =>
    storageKey ? readLayout(storageKey) : undefined);
  const items = useMemo<WidgetGridItem[]>(() => preferredIds.flatMap((id) => {
    const module = ADMIN_MODULES.find((entry) => entry.id === id);
    if (!module || module.available === false || !hasPermission(getAdminModulePermission(module), 'view')) return [];
    const Icon = module.icon;
    return [{
      id,
      title: module.name,
      icon: <Icon size={16} />,
      defaultSpan: 2,
      render: () => (
        <Link data-no-press aria-label={`Abrir ${module.name}`} to={module.path} className="group flex h-full items-center justify-between gap-2 rounded-xl text-sm font-semibold text-blue-700 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300 dark:hover:text-blue-100">
          Abrir herramienta <ExternalLink size={15} aria-hidden="true" className="shrink-0" />
        </Link>
      ),
    }];
  }), [hasPermission]);

  if (!items.length) return null;
  const saveLayout = (next: WidgetLayoutItem[]) => {
    setLayout(next);
    if (storageKey) {
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
    }
  };
  const resetLayout = () => {
    setLayout(undefined);
    if (storageKey) {
      try { localStorage.removeItem(storageKey); } catch { /* Storage may be unavailable. */ }
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200/70 bg-white/75 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/65 sm:p-5">
      <button type="button" aria-expanded={open} aria-controls="dashboard-quick-widgets"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-blue-500">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300"><LayoutGrid size={19} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black text-slate-900 dark:text-white">Accesos personalizables</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Organiza tus herramientas frecuentes</span>
        </span>
        <ChevronDown size={18} className={`text-slate-500 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div id="dashboard-quick-widgets" className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-slate-600 dark:text-slate-300">Arrastra desde el asa para ordenar las tarjetas.</p>
          <button type="button" onClick={resetLayout} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 focus-visible:outline-2 dark:text-blue-300"><RotateCcw size={13} /> Restablecer</button>
        </div>
        <WidgetGrid items={items} layout={layout} onLayoutChange={saveLayout} rowHeight={104} />
      </div>}
    </section>
  );
}
