import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  ChevronRight,
  FilePlus2,
  LayoutGrid,
  Link2,
  List,
  MapPin,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import AdminHeader from '../../components/admin/AdminHeader';
import OperationsCenter from '../../features/budgets/components/OperationsCenter';
import { BudgetsKpiStrip } from '../../features/budgets/components/BudgetsKpiStrip';
import { BudgetEditorModal } from '../../features/budgets/components/BudgetEditorModal';
import { RepairEditorModal } from '../../features/budgets/components/RepairEditorModal';
import {
  listBudgets,
  listRepairs,
  updateBudgetStatus,
  updateRepairStatus,
} from '../../features/budgets/services/budgetsService';
import type { BudgetProposal, BudgetStatus, MaintenanceRequest, RepairStatus } from '../../features/budgets/types';
import {
  formatMoney,
  glassPanelClass,
  inputClass,
  PRIORITY_BADGE,
  PRIORITY_BORDER,
  PRIORITY_LABELS,
  PRIORITY_WEIGHT,
  STATUS_BADGE,
  STATUS_LABELS,
} from '../../features/budgets/styles';

type TabKey = 'overview' | 'budgets' | 'repairs' | 'orders' | 'assets' | 'workorders';
type BudgetSortKey = 'recientes' | 'monto' | 'prioridad';

const NEXT_BUDGET_STATUS: Partial<Record<BudgetStatus, BudgetStatus>> = {
  draft: 'review',
  review: 'approved',
  approved: 'executed',
};

const NEXT_REPAIR_STATUS: Partial<Record<RepairStatus, RepairStatus>> = {
  pending: 'quoted',
  quoted: 'in_progress',
  in_progress: 'resolved',
};

const BUDGET_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'Todos' },
  { value: 'draft', label: 'Borrador' },
  { value: 'review', label: 'En revisión' },
  { value: 'approved', label: 'Aprobado' },
  { value: 'executed', label: 'Ejecutado' },
  { value: 'rejected', label: 'Rechazado' },
];

const REPAIR_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'Todos' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'quoted', label: 'Cotizado' },
  { value: 'in_progress', label: 'En proceso' },
  { value: 'resolved', label: 'Resuelto' },
];

function EmptyState({
  icon,
  title,
  text,
  onClick,
  label,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  onClick: () => void;
  label: string;
}) {
  return (
    <div className={`${glassPanelClass} flex flex-col items-center justify-center border-dashed p-12 text-center lg:col-span-2`}>
      <span className="mb-3 grid size-14 place-items-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
        {icon}
      </span>
      <h3 className="text-lg font-black text-slate-950 dark:text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{text}</p>
      <button
        type="button"
        onClick={onClick}
        className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-blue-700"
      >
        {label}
      </button>
    </div>
  );
}

export default function BudgetsRepairsManager() {
  const [budgets, setBudgets] = useState<BudgetProposal[]>([]);
  const [repairs, setRepairs] = useState<MaintenanceRequest[]>([]);
  const [tab, setTab] = useState<TabKey>('overview');
  const [query, setQuery] = useState('');
  const [budgetStatusFilter, setBudgetStatusFilter] = useState('');
  const [budgetSort, setBudgetSort] = useState<BudgetSortKey>('recientes');
  const [repairStatusFilter, setRepairStatusFilter] = useState('');
  const [repairView, setRepairView] = useState<'list' | 'grid'>('list');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [budgetEditor, setBudgetEditor] = useState<BudgetProposal | 'new' | null>(null);
  const [repairEditor, setRepairEditor] = useState<MaintenanceRequest | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [budgetRows, repairRows] = await Promise.all([listBudgets(), listRepairs()]);
      setBudgets(budgetRows);
      setRepairs(repairRows);
    } catch (loadError) {
      console.error('No se pudieron cargar presupuestos y arreglos', loadError);
      setError('No fue posible cargar los datos. Verifica que la migración esté aplicada y vuelve a intentar.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const budgetTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of budgets) map.set(b.id, b.title);
    return map;
  }, [budgets]);

  const linkedRepairsCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of repairs) {
      if (r.linked_budget_id) map.set(r.linked_budget_id, (map.get(r.linked_budget_id) ?? 0) + 1);
    }
    return map;
  }, [repairs]);

  const filteredBudgets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = budgets.filter((item) => {
      if (budgetStatusFilter && item.status !== budgetStatusFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.category} ${item.summary}`.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      if (budgetSort === 'monto') return (b.total_estimated || 0) - (a.total_estimated || 0);
      if (budgetSort === 'prioridad') return (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [budgets, budgetSort, budgetStatusFilter, query]);

  const filteredRepairs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repairs.filter((item) => {
      if (repairStatusFilter && item.status !== repairStatusFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.location} ${item.category} ${item.vendor}`.toLowerCase().includes(q);
    });
  }, [repairs, query, repairStatusFilter]);

  const handleAdvanceBudget = async (budget: BudgetProposal, next: BudgetStatus) => {
    setBudgets((current) => current.map((item) => (item.id === budget.id ? { ...item, status: next } : item)));
    try {
      await updateBudgetStatus(budget.id, next);
      toast.success(`Propuesta movida a ${STATUS_LABELS[next]}.`);
    } catch (err) {
      console.error('No se pudo actualizar estado de presupuesto', err);
      await load();
      toast.error('No se pudo actualizar el estado.');
    }
  };

  const handleAdvanceRepair = async (repair: MaintenanceRequest, next: RepairStatus) => {
    setRepairs((current) => current.map((item) => (item.id === repair.id ? { ...item, status: next } : item)));
    try {
      await updateRepairStatus(repair.id, next);
      toast.success(`Arreglo movido a ${STATUS_LABELS[next]}.`);
    } catch (err) {
      console.error('No se pudo actualizar estado de arreglo', err);
      await load();
      toast.error('No se pudo actualizar el estado.');
    }
  };

  const tabs: Array<{ key: TabKey; label: string; count?: number }> = [
    { key: 'overview', label: 'Resumen' },
    { key: 'budgets', label: 'Presupuestos', count: budgets.length },
    { key: 'repairs', label: 'Arreglos', count: repairs.length },
    { key: 'orders', label: 'Órdenes' },
    { key: 'assets', label: 'Activos' },
    { key: 'workorders', label: 'Trabajos' },
  ];

  return (
    <div className="relative min-h-full space-y-6 text-slate-800 dark:text-slate-100">
      <div
        className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]"
        aria-hidden="true"
      />

      <AdminHeader
        eyebrow="Centro de decisión"
        title="Presupuestos & Arreglos"
        description="Convierte necesidades de la iglesia en decisiones claras, presentables y accionables."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRepairEditor('new')}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/70 bg-white/75 px-4 text-xs font-black text-slate-800 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white dark:border-white/10 dark:bg-slate-900/75 dark:text-white"
            >
              <Wrench size={15} /> Nuevo arreglo
            </button>
            <button
              type="button"
              onClick={() => setBudgetEditor('new')}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-black text-white shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              <FilePlus2 size={15} /> Nuevo presupuesto
            </button>
          </div>
        }
      />

      <BudgetsKpiStrip budgets={budgets} repairs={repairs} />

      <div className={`${glassPanelClass} flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex flex-wrap gap-1 rounded-2xl bg-slate-200/60 p-1 dark:bg-white/5" role="tablist" aria-label="Secciones de presupuestos y arreglos">
          {tabs.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition ${
                  active
                    ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-amber-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
                {item.count !== undefined && (
                  <span className="rounded-full bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-bold">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="budgets-search" className="sr-only">
            Buscar por nombre, lugar o categoría
          </label>
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="budgets-search"
            name="budgets_search"
            className={`${inputClass} py-2 pl-9`}
            placeholder="Buscar por nombre, lugar o categoría…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
          <span>{error}</span>
          <button type="button" onClick={() => { void load(); }} className="font-black underline">
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className={`${glassPanelClass} h-44 animate-pulse`} />
          ))}
        </div>
      ) : tab === 'budgets' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {BUDGET_FILTER_OPTIONS.map((opt) => {
                const active = budgetStatusFilter === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setBudgetStatusFilter(opt.value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'border-blue-500/40 bg-blue-600 text-white shadow-xs'
                        : 'border-white/70 bg-white/60 text-slate-600 hover:border-blue-400/50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div>
              <label htmlFor="budgets-sort" className="sr-only">Ordenar presupuestos</label>
              <select
                id="budgets-sort"
                name="budgets_sort"
                value={budgetSort}
                onChange={(e) => setBudgetSort(e.target.value as BudgetSortKey)}
                className={`${inputClass} w-auto py-1.5 text-xs font-bold`}
              >
                <option value="recientes">Más recientes</option>
                <option value="monto">Mayor inversión</option>
                <option value="prioridad">Mayor prioridad</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredBudgets.map((budget) => {
              const itemsCount = budget.church_budget_items?.length ?? 0;
              const linkedCount = linkedRepairsCount.get(budget.id) ?? 0;
              const nextStatus = NEXT_BUDGET_STATUS[budget.status];

              return (
                <article
                  key={budget.id}
                  className={`${glassPanelClass} group flex flex-col border-l-4 ${PRIORITY_BORDER[budget.priority] ?? ''} p-5 transition hover:-translate-y-0.5 hover:shadow-2xl`}
                >
                  <button
                    type="button"
                    onClick={() => setBudgetEditor(budget)}
                    className="flex flex-1 items-start justify-between gap-4 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_BADGE[budget.status] ?? ''}`}>
                          {STATUS_LABELS[budget.status] ?? budget.status}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${PRIORITY_BADGE[budget.priority] ?? ''}`}>
                          {PRIORITY_LABELS[budget.priority] ?? budget.priority}
                        </span>
                        <span className="rounded-full border border-slate-200/80 bg-slate-500/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-300">
                          {budget.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-950 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-amber-400">
                        {budget.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                        {budget.summary || 'Sin resumen ejecutivo todavía.'}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>{itemsCount} partida{itemsCount === 1 ? '' : 's'}</span>
                        {linkedCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                            <Link2 size={12} /> {linkedCount} arreglo{linkedCount === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                    </div>

                    {budget.cover_image_url ? (
                      <img
                        src={budget.cover_image_url}
                        alt={budget.title}
                        width={80}
                        height={80}
                        loading="lazy"
                        className="size-20 shrink-0 rounded-2xl border border-slate-200/70 object-cover dark:border-white/10"
                      />
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                        <Sparkles size={22} />
                      </span>
                    )}
                  </button>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-4 dark:border-white/10">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Estimado</p>
                      <p className="text-xl font-black text-slate-950 dark:text-amber-400">
                        {formatMoney(budget.total_estimated, budget.currency)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => { void handleAdvanceBudget(budget, nextStatus); }}
                          className="inline-flex items-center gap-1 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 py-1.5 text-[11px] font-bold text-blue-700 transition hover:bg-blue-500/20 dark:text-blue-300"
                        >
                          {STATUS_LABELS[nextStatus]} <ArrowRight size={12} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setBudgetEditor(budget)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 transition hover:text-blue-600 dark:text-slate-400 dark:hover:text-white"
                      >
                        Abrir <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            {filteredBudgets.length === 0 && (
              <EmptyState
                icon={<FilePlus2 size={24} />}
                title="Aún no hay presupuestos"
                text="Crea la primera propuesta y preséntala con una narrativa clara."
                onClick={() => setBudgetEditor('new')}
                label="Crear presupuesto"
              />
            )}
          </div>
        </div>
      ) : tab === 'repairs' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {REPAIR_FILTER_OPTIONS.map((opt) => {
                const active = repairStatusFilter === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setRepairStatusFilter(opt.value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'border-blue-500/40 bg-blue-600 text-white shadow-xs'
                        : 'border-white/70 bg-white/60 text-slate-600 hover:border-blue-400/50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-white/70 bg-white/70 p-1 dark:border-white/10 dark:bg-slate-900/70">
              <button
                type="button"
                aria-label="Vista de lista"
                aria-pressed={repairView === 'list'}
                onClick={() => setRepairView('list')}
                className={`rounded-lg p-1.5 transition ${repairView === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
              >
                <List size={15} />
              </button>
              <button
                type="button"
                aria-label="Vista de tarjetas"
                aria-pressed={repairView === 'grid'}
                onClick={() => setRepairView('grid')}
                className={`rounded-lg p-1.5 transition ${repairView === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
              >
                <LayoutGrid size={15} />
              </button>
            </div>
          </div>

          {filteredRepairs.length === 0 ? (
            <EmptyState
              icon={<Wrench size={24} />}
              title="No hay arreglos registrados"
              text="Registra daños, compras necesarias y evidencias para darles seguimiento."
              onClick={() => setRepairEditor('new')}
              label="Registrar arreglo"
            />
          ) : repairView === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredRepairs.map((repair) => {
                const nextStatus = NEXT_REPAIR_STATUS[repair.status];
                const linkedTitle = repair.linked_budget_id ? budgetTitleById.get(repair.linked_budget_id) : null;
                return (
                  <article
                    key={repair.id}
                    className={`${glassPanelClass} flex flex-col border-l-4 ${PRIORITY_BORDER[repair.priority] ?? ''} overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-2xl`}
                  >
                    <button type="button" onClick={() => setRepairEditor(repair)} className="flex-1 text-left">
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_BADGE[repair.priority] ?? ''}`}>
                          {PRIORITY_LABELS[repair.priority] ?? repair.priority}
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[repair.status] ?? ''}`}>
                          {STATUS_LABELS[repair.status] ?? repair.status}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-slate-950 dark:text-white">{repair.title}</h3>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin size={12} /> {repair.location || 'Ubicación pendiente'} · {repair.category}
                      </p>
                      {repair.evidence_urls?.[0] && (
                        <img
                          src={repair.evidence_urls[0]}
                          alt={repair.title}
                          width={360}
                          height={140}
                          loading="lazy"
                          className="mt-3 h-32 w-full rounded-xl border border-slate-200/70 object-cover dark:border-white/10"
                        />
                      )}
                      {linkedTitle && (
                        <p className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                          <Link2 size={11} /> {linkedTitle}
                        </p>
                      )}
                    </button>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/60 pt-3 dark:border-white/10">
                      <span className="text-base font-black text-slate-900 dark:text-amber-400">
                        {formatMoney(repair.estimated_cost, repair.currency)}
                      </span>
                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => { void handleAdvanceRepair(repair, nextStatus); }}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
                        >
                          {STATUS_LABELS[nextStatus]} <ArrowRight size={11} />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className={`${glassPanelClass} overflow-hidden`}>
              <div className="hidden grid-cols-[1.6fr_0.75fr_0.85fr_0.75fr_auto] gap-4 border-b border-slate-200/70 px-5 py-3 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500 dark:border-white/10 dark:text-slate-400 md:grid">
                <span>Necesidad</span>
                <span>Prioridad</span>
                <span>Estado</span>
                <span>Costo</span>
                <span className="text-right">Acción</span>
              </div>
              {filteredRepairs.map((repair) => {
                const nextStatus = NEXT_REPAIR_STATUS[repair.status];
                const linkedTitle = repair.linked_budget_id ? budgetTitleById.get(repair.linked_budget_id) : null;
                return (
                  <div
                    key={repair.id}
                    className={`grid gap-3 border-b border-slate-200/60 border-l-4 ${PRIORITY_BORDER[repair.priority] ?? ''} px-5 py-4 transition last:border-b-0 hover:bg-slate-500/5 dark:border-white/10 md:grid-cols-[1.6fr_0.75fr_0.85fr_0.75fr_auto] md:items-center md:gap-4`}
                  >
                    <button type="button" onClick={() => setRepairEditor(repair)} className="text-left">
                      <p className="font-black text-slate-950 dark:text-white">{repair.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {repair.location || 'Ubicación pendiente'} · {repair.category}
                        {linkedTitle ? ` · Vinculado: ${linkedTitle}` : ''}
                      </p>
                    </button>
                    <div>
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_BADGE[repair.priority] ?? ''}`}>
                        {PRIORITY_LABELS[repair.priority] ?? repair.priority}
                      </span>
                    </div>
                    <div>
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[repair.status] ?? ''}`}>
                        {STATUS_LABELS[repair.status] ?? repair.status}
                      </span>
                    </div>
                    <span className="font-black text-slate-800 dark:text-amber-400">
                      {formatMoney(repair.estimated_cost, repair.currency)}
                    </span>
                    <div className="flex items-center justify-end gap-2">
                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => { void handleAdvanceRepair(repair, nextStatus); }}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
                        >
                          {STATUS_LABELS[nextStatus]} <ArrowRight size={11} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Editar arreglo"
                        onClick={() => setRepairEditor(repair)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/10 hover:text-slate-700 dark:hover:text-white"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <OperationsCenter view={tab} budgets={budgets} repairs={repairs} searchQuery={query} onChanged={load} />
      )}

      {budgetEditor && (
        <BudgetEditorModal
          initial={budgetEditor === 'new' ? undefined : budgetEditor}
          onClose={() => setBudgetEditor(null)}
          onSaved={load}
        />
      )}
      {repairEditor && (
        <RepairEditorModal
          initial={repairEditor === 'new' ? undefined : repairEditor}
          budgets={budgets}
          onClose={() => setRepairEditor(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
