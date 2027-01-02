import { AlertTriangle, CircleDollarSign, FilePlus2, Wrench } from 'lucide-react';
import type { BudgetProposal, MaintenanceRequest } from '../types';
import { formatMoney, glassPanelClass } from '../styles';

interface BudgetsKpiStripProps {
  budgets: BudgetProposal[];
  repairs: MaintenanceRequest[];
}

export function BudgetsKpiStrip({ budgets, repairs }: BudgetsKpiStripProps) {
  const approvedList = budgets.filter((item) => item.status === 'approved' || item.status === 'executed');
  const inReviewCount = budgets.filter((item) => item.status === 'review').length;

  const approvedByCurrency = new Map<string, number>();
  for (const b of approvedList) {
    const code = b.currency || 'COP';
    approvedByCurrency.set(code, (approvedByCurrency.get(code) ?? 0) + (b.total_estimated || 0));
  }
  const [primaryCur, primaryAmt] = Array.from(approvedByCurrency.entries())[0] ?? ['USD', 0];

  const openRepairs = repairs.filter((item) => item.status !== 'resolved' && item.status !== 'archived');
  const resolvedCount = repairs.filter((item) => item.status === 'resolved').length;
  const resolvedPct = repairs.length > 0 ? Math.round((resolvedCount / repairs.length) * 100) : 0;

  const urgentOpen = openRepairs.filter((item) => item.priority === 'urgent');
  const criticalBudgets = budgets.filter(
    (item) => item.priority === 'critical' && item.status !== 'executed' && item.status !== 'rejected' && item.status !== 'archived',
  );
  const openRepairCost = openRepairs.reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
  const openRepairCurrency = openRepairs[0]?.currency || primaryCur;

  const cards = [
    {
      label: 'Aprobado para invertir',
      value: formatMoney(primaryAmt, primaryCur),
      badge: `${approvedList.length} aprobada${approvedList.length === 1 ? '' : 's'}`,
      sub: approvedByCurrency.size > 1 ? `+${approvedByCurrency.size - 1} moneda(s)` : 'Aprobadas y ejecutadas',
      icon: CircleDollarSign,
      iconWrap: 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400',
      badgeWrap: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Propuestas creadas',
      value: String(budgets.length),
      badge: `${inReviewCount} en revisión`,
      sub: 'Presupuestos registrados',
      icon: FilePlus2,
      iconWrap: 'border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400',
      badgeWrap: 'border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300',
    },
    {
      label: 'Arreglos pendientes',
      value: String(openRepairs.length),
      badge: `${resolvedPct}% resueltos`,
      sub: `${resolvedCount} de ${repairs.length} completados`,
      icon: Wrench,
      iconWrap: 'border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400',
      badgeWrap: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-300',
    },
    {
      label: 'Atención urgente',
      value: String(urgentOpen.length + criticalBudgets.length),
      badge: openRepairCost > 0 ? formatMoney(openRepairCost, openRepairCurrency) : 'Sin costo pend.',
      sub: `${urgentOpen.length} arreglo(s) · ${criticalBudgets.length} crítica(s)`,
      icon: AlertTriangle,
      iconWrap: 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400',
      badgeWrap:
        urgentOpen.length + criticalBudgets.length > 0
          ? 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
  ];

  return (
    <section aria-label="Resumen de presupuestos y arreglos" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.label}
            className={`${glassPanelClass} p-5 transition hover:-translate-y-0.5 hover:shadow-2xl`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className={`grid size-11 shrink-0 place-items-center rounded-2xl border ${card.iconWrap}`}>
                <Icon size={20} />
              </span>
              <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${card.badgeWrap}`}>
                {card.badge}
              </span>
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              {card.label}
            </p>
            <p className="mt-1 text-2xl font-black tracking-tight text-slate-950 dark:text-white">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
          </article>
        );
      })}
    </section>
  );
}
