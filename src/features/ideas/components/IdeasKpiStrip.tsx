import { CheckCircle2, Clock3, Lightbulb, Wallet } from 'lucide-react';
import type { Idea } from '../types';

interface IdeasKpiStripProps {
  ideas: Idea[];
}

export function IdeasKpiStrip({ ideas }: IdeasKpiStripProps) {
  const total = ideas.length;
  const nuevas = ideas.filter((i) => i.estado === 'nueva').length;
  const fijadas = ideas.filter((i) => i.es_fijada).length;
  const enRevision = ideas.filter((i) => i.estado === 'en_revision').length;
  const urgentes = ideas.filter((i) => i.prioridad === 'urgente' && i.estado !== 'rechazada' && i.estado !== 'implementada').length;
  const aprobadas = ideas.filter((i) => i.estado === 'aprobada' || i.estado === 'implementada').length;
  const avancePct = total > 0 ? Math.round((aprobadas / total) * 100) : 0;

  const totalsByCurrency = new Map<string, number>();
  for (const idea of ideas) {
    if (idea.monto_estimado !== null && idea.estado !== 'rechazada') {
      const code = idea.moneda || 'USD';
      totalsByCurrency.set(code, (totalsByCurrency.get(code) ?? 0) + idea.monto_estimado);
    }
  }
  const budgetEntries = Array.from(totalsByCurrency.entries());
  const primaryBudget = budgetEntries[0] ?? ['USD', 0];
  const secondaryBudget = budgetEntries.length > 1 ? `+${budgetEntries.length - 1} moneda(s)` : 'Ideas activas';

  const cards = [
    {
      label: 'Total de ideas',
      value: String(total),
      badge: `${nuevas} nueva${nuevas === 1 ? '' : 's'}`,
      sub: fijadas > 0 ? `${fijadas} fijada${fijadas === 1 ? '' : 's'}` : 'En el tablero',
      icon: Lightbulb,
      iconWrap: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      badgeWrap: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
    },
    {
      label: 'En revisión',
      value: String(enRevision),
      badge: urgentes > 0 ? `${urgentes} urgente${urgentes === 1 ? '' : 's'}` : 'Sin urgentes',
      sub: 'Pendientes de decisión',
      icon: Clock3,
      iconWrap: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
      badgeWrap: urgentes > 0
        ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
        : 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20',
    },
    {
      label: 'Aprobadas / Listas',
      value: String(aprobadas),
      badge: `${avancePct}% del total`,
      sub: 'Aprobadas e implementadas',
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      badgeWrap: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    },
    {
      label: 'Presupuesto estimado',
      value: `${primaryBudget[0]} ${primaryBudget[1].toLocaleString('es-EC', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
      badge: secondaryBudget,
      sub: 'Suma sin rechazadas',
      icon: Wallet,
      iconWrap: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      badgeWrap: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    },
  ];

  return (
    <section aria-label="Resumen de ideas" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.label}
            className="rounded-3xl border border-white/70 bg-white/70 p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-2xl dark:border-white/10 dark:bg-slate-950/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div className={`grid size-11 shrink-0 place-items-center rounded-2xl border ${card.iconWrap}`}>
                <Icon size={20} />
              </div>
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
