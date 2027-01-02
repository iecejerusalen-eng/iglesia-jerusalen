/**
 * Shared Kernel UI — Tokens Glassmorphism, campos de formulario y formateo
 * reutilizables en todos los módulos administrativos (modo claro y oscuro).
 */

export const adminRadialBackdropClass =
  'pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]';

export const glassPanelClass =
  'rounded-3xl border border-white/70 bg-white/70 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60';

export const adminInputClass =
  'w-full rounded-xl border border-slate-200/80 bg-white/85 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-900/75 dark:text-white dark:placeholder:text-slate-400';

export const adminLabelClass =
  'mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400';

export const formatMoney = (value: number, currency = 'USD'): string => {
  const safeValue = Number.isFinite(value) ? value : 0;
  const safeCurrency = (currency || 'USD').toUpperCase();
  const locale = safeCurrency === 'USD' ? 'es-EC' : safeCurrency === 'EUR' ? 'es-ES' : 'es-CO';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: safeCurrency === 'COP' ? 0 : 2,
    }).format(safeValue);
  } catch {
    return `${safeCurrency} ${safeValue.toLocaleString('es-EC')}`;
  }
};
