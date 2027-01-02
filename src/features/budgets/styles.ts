export const STATUS_LABELS: Record<string, string> = {
  draft: 'Borrador',
  review: 'En revisión',
  approved: 'Aprobado',
  rejected: 'Rechazado',
  executed: 'Ejecutado',
  archived: 'Archivado',
  pending: 'Pendiente',
  quoted: 'Cotizado',
  in_progress: 'En proceso',
  resolved: 'Resuelto',
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
  urgent: 'Urgente',
};

export const STATUS_BADGE: Record<string, string> = {
  draft: 'border-slate-500/20 bg-slate-500/10 text-slate-700 dark:text-slate-300',
  review: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  approved: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  rejected: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  executed: 'border-teal-500/20 bg-teal-500/10 text-teal-700 dark:text-teal-300',
  archived: 'border-slate-500/20 bg-slate-500/10 text-slate-500 dark:text-slate-400',
  pending: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  quoted: 'border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  in_progress: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  resolved: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
};

export const PRIORITY_BADGE: Record<string, string> = {
  low: 'border-slate-500/20 bg-slate-500/10 text-slate-600 dark:text-slate-300',
  medium: 'border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  high: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  critical: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  urgent: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

export const PRIORITY_BORDER: Record<string, string> = {
  low: 'border-l-slate-300 dark:border-l-slate-600',
  medium: 'border-l-blue-500',
  high: 'border-l-amber-400',
  critical: 'border-l-rose-500',
  urgent: 'border-l-rose-500',
};

export const PRIORITY_WEIGHT: Record<string, number> = {
  critical: 4,
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const glassPanelClass =
  'rounded-3xl border border-white/70 bg-white/70 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60';

export const inputClass =
  'w-full rounded-xl border border-slate-200/80 bg-white/85 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-900/75 dark:text-white dark:placeholder:text-slate-500';

export const formatMoney = (value: number, currency = 'COP'): string => {
  const safeCurrency = currency || 'COP';
  const locale = safeCurrency === 'USD' ? 'es-EC' : safeCurrency === 'EUR' ? 'es-ES' : 'es-CO';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: safeCurrency === 'COP' ? 0 : 2,
    }).format(value);
  } catch {
    return `${safeCurrency} ${value.toLocaleString('es-EC')}`;
  }
};
