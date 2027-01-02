import type { IdeaPriority, IdeaStatus } from './types';

export const priorityBorder: Record<IdeaPriority, string> = {
  baja: 'border-l-slate-300 dark:border-l-slate-600',
  normal: 'border-l-blue-500',
  alta: 'border-l-amber-400',
  urgente: 'border-l-rose-500',
};

export const priorityBadge: Record<IdeaPriority, string> = {
  baja: 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-300',
  normal: 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-300',
  alta: 'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
  urgente: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
};

export const statusBadge: Record<IdeaStatus, string> = {
  nueva: 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-300',
  en_revision: 'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:text-violet-300',
  aprobada: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  rechazada: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
  implementada: 'bg-teal-500/10 text-teal-700 border-teal-500/20 dark:text-teal-300',
};
