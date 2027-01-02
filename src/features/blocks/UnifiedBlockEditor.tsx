import { useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import SmartImageField from '../../components/common/SmartImageField';
import type { BlockType, ContentBlock } from '../budgets/types';
import { newBlock } from '../budgets/services/budgetsService';
import { BLOCK_PRESETS, BLOCK_REGISTRY } from './registry';

interface UnifiedBlockEditorProps {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  allowedTypes?: readonly BlockType[];
  folder?: string;
}

const inputClass =
  'w-full rounded-xl border border-slate-200/80 bg-white/85 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-900/75 dark:text-white dark:placeholder:text-slate-400';

function Field({
  id,
  label,
  children,
  className = '',
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export default function UnifiedBlockEditor({
  blocks,
  onChange,
  allowedTypes = BLOCK_PRESETS.budget,
  folder = 'general',
}: UnifiedBlockEditorProps) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  const toggleCollapsed = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const update = (id: string, changes: Partial<ContentBlock>) =>
    onChange(blocks.map((block) => (block.id === id ? { ...block, ...changes } : block)));

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const duplicate = (index: number) => {
    const source = blocks[index];
    const copy: ContentBlock = {
      ...source,
      id: crypto.randomUUID(),
      columns: source.columns ? source.columns.map((c) => ({ ...c })) : undefined,
    };
    const next = [...blocks];
    next.splice(index + 1, 0, copy);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {blocks.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300/80 bg-slate-50/50 p-6 text-center text-xs font-semibold text-slate-600 dark:border-white/15 dark:bg-white/[0.02] dark:text-slate-400">
          Aún no hay bloques. Elige un tipo abajo para añadir contenido.
        </div>
      )}
      {blocks.map((block, index) => {
        const isCollapsed = collapsedIds.has(block.id);
        const meta = BLOCK_REGISTRY[block.type];
        const panelId = `block-panel-${block.id}`;

        return (
          <article
            key={block.id}
            aria-label={`Bloque ${index + 1}: ${meta?.label ?? block.type}`}
            className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-xs backdrop-blur-xl transition dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCollapsed(block.id)}
                  aria-expanded={!isCollapsed}
                  aria-controls={panelId}
                  aria-label={`${isCollapsed ? 'Expandir' : 'Contraer'} bloque ${index + 1}`}
                  className="grid size-7 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300"
                >
                  {isCollapsed ? <ChevronRight size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
                </button>
                <span className="grid size-7 place-items-center rounded-lg bg-blue-600 text-[11px] font-black text-white">
                  {index + 1}
                </span>
                <select
                  id={`block-type-${block.id}`}
                  name={`block_type_${index}`}
                  aria-label={`Tipo de bloque ${index + 1}`}
                  className={`${inputClass} w-auto py-1.5 text-xs font-bold`}
                  value={block.type}
                  onChange={(event) => {
                    const nextType = event.target.value as BlockType;
                    const patch: Partial<ContentBlock> = { type: nextType };
                    if (nextType === 'comparison' && (!block.columns || block.columns.length === 0)) {
                      patch.columns = newBlock('comparison').columns;
                    }
                    update(block.id, patch);
                  }}
                >
                  {allowedTypes.map((type) => (
                    <option key={type} value={type}>
                      {BLOCK_REGISTRY[type]?.label ?? type}
                    </option>
                  ))}
                </select>
                {isCollapsed && (
                  <span className="max-w-[180px] truncate text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {block.title || meta?.description}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  aria-label={`Subir bloque ${index + 1}`}
                  onClick={() => move(index, -1)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-500/10 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-30 dark:text-slate-400 dark:hover:text-white"
                >
                  <ArrowUp size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={index === blocks.length - 1}
                  aria-label={`Bajar bloque ${index + 1}`}
                  onClick={() => move(index, 1)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-500/10 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-30 dark:text-slate-400 dark:hover:text-white"
                >
                  <ArrowDown size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Duplicar bloque ${index + 1}`}
                  onClick={() => duplicate(index)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-500/10 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400"
                >
                  <Copy size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar bloque ${index + 1}`}
                  onClick={() => onChange(blocks.filter((item) => item.id !== block.id))}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            {!isCollapsed && (
              <div id={panelId} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field id={`block-title-${block.id}`} label="Título">
                    <input
                      id={`block-title-${block.id}`}
                      name={`block_title_${index}`}
                      className={inputClass}
                      value={block.title ?? ''}
                      onChange={(event) => update(block.id, { title: event.target.value })}
                    />
                  </Field>
                  <Field id={`block-label-${block.id}`} label="Etiqueta">
                    <input
                      id={`block-label-${block.id}`}
                      name={`block_label_${index}`}
                      className={inputClass}
                      value={block.label ?? ''}
                      onChange={(event) => update(block.id, { label: event.target.value })}
                    />
                  </Field>
                </div>

                {block.type === 'comparison' ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(block.columns ?? []).map((column, columnIndex) => (
                      <div
                        key={`${block.id}-${columnIndex}`}
                        className="rounded-xl border border-slate-200/70 bg-white/90 p-2.5 dark:border-white/10 dark:bg-slate-900"
                      >
                        <input
                          id={`block-col-label-${block.id}-${columnIndex}`}
                          name={`block_col_label_${index}_${columnIndex}`}
                          aria-label={`Etiqueta opción ${columnIndex + 1}`}
                          className={`${inputClass} mb-2`}
                          value={column.label}
                          onChange={(event) =>
                            update(block.id, {
                              columns: (block.columns ?? []).map((item, i) =>
                                i === columnIndex ? { ...item, label: event.target.value } : item,
                              ),
                            })
                          }
                        />
                        <input
                          id={`block-col-val-${block.id}-${columnIndex}`}
                          name={`block_col_val_${index}_${columnIndex}`}
                          aria-label={`Detalle opción ${columnIndex + 1}`}
                          className={inputClass}
                          placeholder="Detalle, precio o ventaja"
                          value={column.value}
                          onChange={(event) =>
                            update(block.id, {
                              columns: (block.columns ?? []).map((item, i) =>
                                i === columnIndex ? { ...item, value: event.target.value } : item,
                              ),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                ) : block.type === 'image' ? (
                  <SmartImageField
                    id={`block-body-${block.id}`}
                    name={`block_body_${index}`}
                    label="Imagen del bloque"
                    value={block.url ?? ''}
                    onChange={(url) => update(block.id, { url })}
                    folder={folder}
                  />
                ) : (
                  <Field
                    id={`block-body-${block.id}`}
                    label={block.type === 'video' || block.type === 'link' ? 'URL' : 'Contenido'}
                  >
                    {block.type === 'text' || block.type === 'callout' ? (
                      <textarea
                        id={`block-body-${block.id}`}
                        name={`block_body_${index}`}
                        className={`${inputClass} min-h-24 resize-y`}
                        value={block.content ?? ''}
                        onChange={(event) => update(block.id, { content: event.target.value })}
                      />
                    ) : (
                      <input
                        id={`block-body-${block.id}`}
                        name={`block_body_${index}`}
                        type={block.type === 'video' || block.type === 'link' ? 'url' : 'text'}
                        className={inputClass}
                        value={block.url ?? ''}
                        placeholder="https://…"
                        onChange={(event) => update(block.id, { url: event.target.value })}
                      />
                    )}
                  </Field>
                )}

                {(block.type === 'image' || block.type === 'video') && (
                  <Field id={`block-caption-${block.id}`} label="Descripción">
                    <input
                      id={`block-caption-${block.id}`}
                      name={`block_caption_${index}`}
                      className={inputClass}
                      value={block.caption ?? ''}
                      onChange={(event) => update(block.id, { caption: event.target.value })}
                    />
                  </Field>
                )}
              </div>
            )}
          </article>
        );
      })}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="mr-1 text-xs font-bold text-slate-500 dark:text-slate-400">Añadir bloque:</span>
        {allowedTypes.map((type) => (
          <button
            type="button"
            key={type}
            onClick={() => onChange([...blocks, newBlock(type)])}
            title={BLOCK_REGISTRY[type]?.description}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-blue-500/50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-blue-300"
          >
            <Plus size={12} aria-hidden="true" /> {BLOCK_REGISTRY[type]?.label ?? type}
          </button>
        ))}
      </div>
    </div>
  );
}
