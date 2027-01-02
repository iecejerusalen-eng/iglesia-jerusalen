import { ArrowLeft, ArrowRight } from 'lucide-react';
import { IDEA_STATUS_LABELS, type Idea, type IdeaStatus } from '../types';
import { IdeaCard } from './IdeaCard';

const BOARD_COLUMNS: IdeaStatus[] = ['nueva', 'en_revision', 'aprobada', 'implementada'];

const columnDot: Record<IdeaStatus, string> = {
  nueva: 'bg-blue-500',
  en_revision: 'bg-violet-500',
  aprobada: 'bg-emerald-500',
  implementada: 'bg-teal-500',
  rechazada: 'bg-rose-500',
};

interface IdeasKanbanProps {
  ideas: Idea[];
  votedIds: Set<string>;
  canManage: boolean;
  onOpen: (id: string) => void;
  onVote: (id: string) => void;
  onPin: (idea: Idea) => void;
  onMoveStatus: (ideaId: string, nextStatus: IdeaStatus) => void;
}

export function IdeasKanban({
  ideas,
  votedIds,
  canManage,
  onOpen,
  onVote,
  onPin,
  onMoveStatus,
}: IdeasKanbanProps) {
  const hasRejected = ideas.some((idea) => idea.estado === 'rechazada');
  const columns: IdeaStatus[] = hasRejected ? [...BOARD_COLUMNS, 'rechazada'] : BOARD_COLUMNS;

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((column, colIndex) => {
        const items = ideas.filter((idea) => idea.estado === column);
        const colBudget = items.reduce((sum, item) => sum + (item.monto_estimado ?? 0), 0);
        const prevStatus = colIndex > 0 ? columns[colIndex - 1] : null;
        const nextStatus = colIndex < BOARD_COLUMNS.length - 1 ? BOARD_COLUMNS[colIndex + 1] : null;

        return (
          <section
            key={column}
            className="flex min-w-[300px] flex-1 flex-col rounded-3xl border border-white/60 bg-slate-100/60 p-3.5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/40"
          >
            <header className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${columnDot[column]}`} />
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-200">
                  {IDEA_STATUS_LABELS[column]}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {colBudget > 0 && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    ${colBudget.toLocaleString('es-EC', { maximumFractionDigits: 0 })}
                  </span>
                )}
                <span className="rounded-full border border-slate-200/80 bg-white/80 px-2 py-0.5 text-[10px] font-black text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200">
                  {items.length}
                </span>
              </div>
            </header>

            <div className="flex flex-1 flex-col gap-3">
              {items.length === 0 ? (
                <div className="grid flex-1 min-h-[120px] place-items-center rounded-2xl border border-dashed border-slate-300/70 p-4 text-center text-xs font-medium text-slate-400 dark:border-white/10">
                  Sin ideas en esta etapa
                </div>
              ) : (
                items.map((idea) => (
                  <div key={idea.id} className="space-y-1.5">
                    <IdeaCard
                      idea={idea}
                      isVoted={votedIds.has(idea.id)}
                      canManage={canManage}
                      onOpen={() => onOpen(idea.id)}
                      onVote={() => onVote(idea.id)}
                      onPin={() => onPin(idea)}
                    />
                    {canManage && column !== 'rechazada' && (prevStatus || nextStatus) && (
                      <div className="flex items-center justify-between gap-2 px-1">
                        {prevStatus ? (
                          <button
                            type="button"
                            onClick={() => onMoveStatus(idea.id, prevStatus)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/70 px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:bg-blue-500/10 hover:text-blue-600 dark:bg-white/5 dark:text-slate-300"
                          >
                            <ArrowLeft size={11} /> {IDEA_STATUS_LABELS[prevStatus]}
                          </button>
                        ) : <span />}
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => onMoveStatus(idea.id, nextStatus)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/70 px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:bg-blue-500/10 hover:text-blue-600 dark:bg-white/5 dark:text-slate-300"
                          >
                            {IDEA_STATUS_LABELS[nextStatus]} <ArrowRight size={11} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
