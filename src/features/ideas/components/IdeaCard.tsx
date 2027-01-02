import { CalendarDays, CircleAlert, MessageCircle, Paperclip, Pin, ThumbsUp, Wallet } from 'lucide-react';
import {
  IDEA_CATEGORY_LABELS,
  IDEA_PRIORITY_LABELS,
  IDEA_STATUS_LABELS,
  type Idea,
  type IdeaStatus,
} from '../types';
import { priorityBadge, priorityBorder, statusBadge } from '../styles';

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function initials(value: string) {
  return value.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'IJ';
}

function isOverdue(dateStr: string | null, status: IdeaStatus) {
  if (!dateStr || status === 'implementada' || status === 'rechazada') return false;
  return new Date(dateStr).getTime() < Date.now() - 86_400_000;
}

interface IdeaCardProps {
  idea: Idea;
  layout?: 'grid' | 'list';
  isVoted?: boolean;
  canManage: boolean;
  onOpen: () => void;
  onVote: () => void;
  onPin?: () => void;
}

export function IdeaCard({
  idea,
  layout = 'grid',
  isVoted = false,
  canManage,
  onOpen,
  onVote,
  onPin,
}: IdeaCardProps) {
  const overdue = isOverdue(idea.fecha_limite, idea.estado);
  const authorLabel = idea.es_anonima ? 'Anónimo' : idea.autor_nombre;
  const visibleTags = idea.etiquetas.slice(0, 3);
  const extraTags = Math.max(0, idea.etiquetas.length - visibleTags.length);
  const tintStyle =
    idea.color_card && idea.color_card.toLowerCase() !== '#ffffff'
      ? { backgroundImage: `linear-gradient(135deg, ${idea.color_card}18, transparent 60%)` }
      : undefined;

  if (layout === 'list') {
    return (
      <article
        className={`group flex flex-col gap-3 rounded-3xl border border-white/70 border-l-4 ${priorityBorder[idea.prioridad]} bg-white/70 p-4 shadow-lg backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-xl dark:border-white/10 dark:bg-slate-950/60 sm:flex-row sm:items-center`}
        style={tintStyle}
      >
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusBadge[idea.estado]}`}>
              {IDEA_STATUS_LABELS[idea.estado]}
            </span>
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityBadge[idea.prioridad]}`}>
              {idea.prioridad === 'urgente' && <CircleAlert size={10} className="mr-1" />}
              {IDEA_PRIORITY_LABELS[idea.prioridad]}
            </span>
            <span className="rounded-full border border-slate-200/80 bg-slate-500/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-300">
              {idea.departamento.replaceAll('_', ' ')}
            </span>
            {idea.es_fijada && <Pin size={13} className="text-amber-500" aria-label="Fijada" />}
          </div>
          <h3 className="mt-2 truncate text-base font-black text-slate-950 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
            {idea.titulo}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">
            {idea.descripcion || 'Sin descripción adicional.'}
          </p>
        </button>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {idea.monto_estimado !== null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              <Wallet size={12} /> {idea.moneda} {idea.monto_estimado.toFixed(2)}
            </span>
          )}
          {idea.fecha_limite && (
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${overdue ? 'border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300' : 'border-slate-200/80 bg-white/60 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'}`}>
              <CalendarDays size={12} /> {formatDate(idea.fecha_limite)}
            </span>
          )}
          {canManage && onPin && (
            <button
              type="button"
              onClick={onPin}
              aria-label={idea.es_fijada ? 'Desfijar idea' : 'Fijar idea'}
              className={`rounded-xl border p-2 transition ${idea.es_fijada ? 'border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300' : 'border-slate-200/80 bg-white/60 text-slate-400 hover:text-amber-500 dark:border-white/10 dark:bg-white/5'}`}
            >
              <Pin size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={onVote}
            aria-pressed={isVoted}
            aria-label={isVoted ? 'Quitar apoyo' : 'Apoyar idea'}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              isVoted
                ? 'border-blue-500/40 bg-blue-600 text-white shadow-sm'
                : 'border-slate-200/80 bg-white/70 text-slate-600 hover:border-blue-400/50 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
            }`}
          >
            <ThumbsUp size={14} /> {idea.votos_count}
          </button>
          <span className="inline-flex items-center gap-1 px-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
            <MessageCircle size={14} /> {idea.comentarios_count}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-white/70 border-l-4 ${priorityBorder[idea.prioridad]} bg-white/70 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-slate-950/60`}
      style={tintStyle}
    >
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityBadge[idea.prioridad]}`}>
              {idea.prioridad === 'urgente' && <CircleAlert size={10} className="mr-1" />}
              {IDEA_PRIORITY_LABELS[idea.prioridad]}
            </span>
            <span className="rounded-full border border-slate-200/80 bg-slate-500/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-300">
              {idea.departamento.replaceAll('_', ' ')}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusBadge[idea.estado]}`}>
              {IDEA_STATUS_LABELS[idea.estado]}
            </span>
            {canManage && onPin && (
              <button
                type="button"
                onClick={onPin}
                aria-label={idea.es_fijada ? 'Desfijar idea' : 'Fijar idea'}
                className={`grid min-h-8 min-w-8 place-items-center rounded-lg border p-1.5 transition focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${idea.es_fijada ? 'border-amber-500/30 bg-amber-500/15 text-amber-500' : 'border-transparent text-slate-400 opacity-0 hover:bg-slate-500/10 hover:text-amber-500 group-hover:opacity-100 group-focus-within:opacity-100'}`}
              >
                <Pin size={14} aria-hidden="true" />
              </button>
            )}
            {!canManage && idea.es_fijada && <Pin size={13} className="text-amber-500" aria-label="Fijada" />}
          </div>
        </div>

        <button type="button" onClick={onOpen} className="mt-3 flex flex-1 flex-col text-left">
          <h3 className="line-clamp-2 text-base font-black leading-snug text-slate-950 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
            {idea.titulo}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-5 text-slate-600 dark:text-slate-400">
            {idea.descripcion || 'Sin descripción adicional.'}
          </p>

          {idea.adjuntos[0] && (
            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]">
              {idea.adjuntos[0].tipo === 'imagen' ? (
                <img
                  src={idea.adjuntos[0].url}
                  alt={idea.adjuntos[0].nombre_archivo || idea.titulo}
                  width={400}
                  height={144}
                  loading="lazy"
                  className="h-36 w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex items-center gap-2 p-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <Paperclip size={14} className="text-blue-500" />
                  <span className="truncate">{idea.adjuntos[0].nombre_archivo || idea.adjuntos[0].link_dominio || 'Adjunto'}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-auto pt-3">
            {visibleTags.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-1">
                {visibleTags.map((tag) => (
                  <span key={tag.id} className="rounded-md bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    #{tag.etiqueta}
                  </span>
                ))}
                {extraTags > 0 && (
                  <span className="rounded-md bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    +{extraTags}
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] text-slate-600 dark:text-slate-300">
                {IDEA_CATEGORY_LABELS[idea.categoria]}
              </span>
              {idea.monto_estimado !== null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-amber-700 dark:text-amber-300">
                  <Wallet size={11} /> {idea.moneda} {idea.monto_estimado.toFixed(2)}
                </span>
              )}
              {idea.fecha_limite && (
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${overdue ? 'bg-rose-500/10 text-rose-600 dark:text-rose-300' : 'bg-slate-500/10 text-slate-500 dark:text-slate-400'}`}>
                  <CalendarDays size={11} /> {formatDate(idea.fecha_limite)}
                </span>
              )}
            </div>
          </div>
        </button>
      </div>

      <footer className="flex items-center gap-2.5 border-t border-slate-200/60 px-5 py-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
        {idea.autor_avatar && !idea.es_anonima ? (
          <img
            src={idea.autor_avatar}
            alt={authorLabel}
            width={28}
            height={28}
            loading="lazy"
            className="size-7 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-500/15 text-[10px] font-black text-blue-700 dark:text-blue-300">
            {initials(authorLabel)}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate font-medium">
          {authorLabel} · {formatDate(idea.created_at)}
        </span>
        <button
          type="button"
          onClick={onVote}
          aria-pressed={isVoted}
          aria-label={isVoted ? 'Quitar apoyo' : 'Apoyar idea'}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition ${
            isVoted
              ? 'bg-blue-600 text-white shadow-xs'
              : 'hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-300'
          }`}
        >
          <ThumbsUp size={13} /> {idea.votos_count}
        </button>
        <span className="inline-flex items-center gap-1 font-bold" aria-label={`${idea.comentarios_count} comentarios`}>
          <MessageCircle size={13} /> {idea.comentarios_count}
        </span>
      </footer>
    </article>
  );
}
