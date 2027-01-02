import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Eye, Pencil, Plus, Save, Sparkles, Star, Trash2, Video, X } from 'lucide-react';
import { toast } from 'sonner';
import SmartImageField from '../../../components/common/SmartImageField';
import { useConfirmStore } from '../../../store/useConfirmStore';
import { deleteBudget, newBlock, saveBudget } from '../services/budgetsService';
import { calculateBudgetTotal, emptyBudgetItem } from '../types';
import type { BlockType, BudgetItem, BudgetPriority, BudgetProposal, BudgetStatus, ContentBlock } from '../types';
import { formatMoney, inputClass, PRIORITY_BADGE, PRIORITY_LABELS, STATUS_BADGE, STATUS_LABELS } from '../styles';

const emptyBudget = (): Partial<BudgetProposal> & { items: BudgetItem[] } => ({
  title: '',
  status: 'draft',
  priority: 'medium',
  category: 'general',
  summary: '',
  what_text: '',
  how_text: '',
  why_text: '',
  cover_image_url: '',
  blocks: [],
  currency: 'USD',
  items: [emptyBudgetItem()],
});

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

const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  heading: 'Título',
  text: 'Texto',
  image: 'Imagen',
  video: 'Video',
  link: 'Enlace',
  comparison: 'Comparación',
  callout: 'Llamado',
};

function BlockBuilder({
  blocks,
  onChange,
}: {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
}) {
  const update = (id: string, changes: Partial<ContentBlock>) =>
    onChange(blocks.map((block) => (block.id === id ? { ...block, ...changes } : block)));

  return (
    <div className="space-y-3">
      {blocks.map((block, index) => (
        <div
          key={block.id}
          className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.03]"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-lg bg-blue-600 text-[11px] font-black text-white">
                {index + 1}
              </span>
              <select
                id={`block-type-${block.id}`}
                name={`block_type_${index}`}
                aria-label={`Tipo de bloque ${index + 1}`}
                className={`${inputClass} w-auto py-1.5`}
                value={block.type}
                onChange={(event) => update(block.id, { type: event.target.value as BlockType })}
              >
                {(Object.keys(BLOCK_TYPE_LABELS) as BlockType[]).map((type) => (
                  <option key={type} value={type}>{BLOCK_TYPE_LABELS[type]}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-label="Eliminar bloque"
              onClick={() => onChange(blocks.filter((item) => item.id !== block.id))}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
            >
              <Trash2 size={15} />
            </button>
          </div>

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
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {(block.columns ?? []).map((column, columnIndex) => (
                <div
                  key={`${block.id}-${columnIndex}`}
                  className="rounded-xl border border-slate-200/70 bg-white p-2.5 dark:border-white/10 dark:bg-slate-900"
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
            <div className="mt-3">
              <SmartImageField
                id={`block-body-${block.id}`}
                name={`block_body_${index}`}
                label="Imagen del bloque"
                value={block.url ?? ''}
                onChange={(url) => update(block.id, { url })}
                folder="budgets"
              />
            </div>
          ) : (
            <Field
              id={`block-body-${block.id}`}
              label={block.type === 'video' || block.type === 'link' ? 'URL' : 'Contenido'}
              className="mt-3"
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
                  className={inputClass}
                  value={block.url ?? ''}
                  placeholder="https://…"
                  onChange={(event) => update(block.id, { url: event.target.value })}
                />
              )}
            </Field>
          )}

          {(block.type === 'image' || block.type === 'video') && (
            <Field id={`block-caption-${block.id}`} label="Descripción" className="mt-3">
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
      ))}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="mr-1 text-xs font-bold text-slate-500 dark:text-slate-400">Añadir bloque:</span>
        {(Object.keys(BLOCK_TYPE_LABELS) as BlockType[]).map((type) => (
          <button
            type="button"
            key={type}
            onClick={() => onChange([...blocks, newBlock(type)])}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-blue-500/50 hover:text-blue-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-blue-300"
          >
            <Plus size={12} /> {BLOCK_TYPE_LABELS[type]}
          </button>
        ))}
      </div>
    </div>
  );
}

interface BudgetEditorModalProps {
  initial?: BudgetProposal;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function BudgetEditorModal({ initial, onClose, onSaved }: BudgetEditorModalProps) {
  const confirm = useConfirmStore((state) => state.confirm);
  const [form, setForm] = useState(() => {
    if (!initial) return emptyBudget();
    const { church_budget_items, ...proposal } = initial;
    return { ...proposal, items: church_budget_items ?? [] };
  });
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  const total = calculateBudgetTotal(form.items);
  const currency = form.currency ?? 'USD';
  const set = (key: string, value: unknown) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!form.title?.trim()) return toast.error('Escribe un título para el presupuesto.');
    setSaving(true);
    try {
      await saveBudget(
        {
          title: form.title.trim(),
          status: (form.status ?? 'draft') as BudgetStatus,
          priority: (form.priority ?? 'medium') as BudgetPriority,
          category: form.category ?? 'general',
          summary: form.summary ?? '',
          what_text: form.what_text ?? '',
          how_text: form.how_text ?? '',
          why_text: form.why_text ?? '',
          cover_image_url: form.cover_image_url || null,
          blocks: form.blocks ?? [],
          total_estimated: total,
          currency,
          items: form.items.map((item) => ({ ...item, currency })),
        },
        initial?.id,
      );
      toast.success('Presupuesto guardado.');
      await onSaved();
      onClose();
    } catch (error) {
      console.error('No se pudo guardar el presupuesto', error);
      toast.error('No se pudo guardar. Revisa la conexión y vuelve a intentarlo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initial) return;
    const ok = await confirm({
      title: 'Eliminar propuesta',
      message: `¿Seguro que deseas eliminar "${initial.title}"?\n\nEsta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger',
    });
    if (!ok) return;
    setSaving(true);
    try {
      await deleteBudget(initial.id);
      toast.success('Propuesta eliminada.');
      await onSaved();
      onClose();
    } catch (error) {
      console.error('No se pudo eliminar el presupuesto', error);
      toast.error('No se pudo eliminar la propuesta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-md sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-white/70 bg-slate-50/95 shadow-2xl dark:border-white/10 dark:bg-slate-950/95"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/10">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">
              Constructor · Presupuesto
            </p>
            <h2 className="text-xl font-black text-slate-950 dark:text-white">
              {initial ? 'Editar propuesta' : 'Nueva propuesta de compra'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreview(!preview)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              {preview ? <Pencil size={14} /> : <Eye size={14} />}
              {preview ? 'Seguir editando' : 'Vista presentación'}
            </button>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {preview ? (
          <div className="p-6 sm:p-10">
            <div className="mx-auto max-w-3xl space-y-6">
              <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white shadow-xl">
                {form.cover_image_url && (
                  <img
                    src={form.cover_image_url}
                    alt="Portada del presupuesto"
                    width={900}
                    height={240}
                    className="h-56 w-full object-cover opacity-75"
                  />
                )}
                <div className="p-7">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[form.status ?? 'draft']}`}>
                      {STATUS_LABELS[form.status ?? 'draft']}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_BADGE[form.priority ?? 'medium']}`}>
                      {PRIORITY_LABELS[form.priority ?? 'medium']}
                    </span>
                  </div>
                  <h3 className="text-3xl font-black">{form.title || 'Sin título'}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/80">
                    {form.summary || 'Sin resumen ejecutivo.'}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['Qué', form.what_text],
                  ['Cómo', form.how_text],
                  ['Para qué', form.why_text],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                      {label}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {value || 'Pendiente de completar'}
                    </p>
                  </div>
                ))}
              </div>

              {(form.blocks ?? []).length > 0 && (
                <div className="space-y-4">
                  {(form.blocks ?? []).map((block) => (
                    <div key={block.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-white/[0.04]">
                      {block.title && <h4 className="font-bold text-slate-950 dark:text-white">{block.title}</h4>}
                      {block.type === 'image' && block.url ? (
                        <img
                          src={block.url}
                          alt={block.caption || block.title || 'Imagen'}
                          width={760}
                          height={320}
                          className="mt-3 max-h-72 w-full rounded-xl object-cover"
                        />
                      ) : block.type === 'video' && block.url ? (
                        <a href={block.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400">
                          <Video size={16} /> Ver video de referencia
                        </a>
                      ) : block.type === 'comparison' ? (
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {(block.columns ?? []).map((column) => (
                            <div key={column.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
                              <b className="text-slate-900 dark:text-white">{column.label}</b>
                              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{column.value}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {block.content || block.url}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {form.items.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-white/[0.04]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200/80 bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Partida</th>
                        <th className="px-4 py-3">Cant.</th>
                        <th className="px-4 py-3">Unitario</th>
                        <th className="px-4 py-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                      {form.items.map((item, idx) => (
                        <tr key={item.id ?? idx} className={item.is_recommended ? 'bg-amber-500/5' : ''}>
                          <td className="px-4 py-3">
                            <p className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                              {item.is_recommended && <Star size={13} className="fill-amber-400 text-amber-400" />}
                              {item.name || `Opción ${idx + 1}`}
                            </p>
                            {item.vendor && <p className="text-xs text-slate-500">{item.vendor}</p>}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{item.quantity}</td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{formatMoney(item.unit_price, currency)}</td>
                          <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                            {formatMoney(item.quantity * item.unit_price, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-500/25 bg-amber-500/10 p-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-800 dark:text-amber-300">
                    Inversión estimada
                  </p>
                  <p className="mt-1 text-3xl font-black text-slate-950 dark:text-white">
                    {formatMoney(total, currency)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => { void submit(); }}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white shadow-lg transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={16} /> {saving ? 'Guardando…' : 'Guardar propuesta'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_0.8fr]">
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="budget-title" label="Nombre del presupuesto" className="sm:col-span-2">
                  <input
                    id="budget-title"
                    name="budget_title"
                    className={inputClass}
                    value={form.title ?? ''}
                    onChange={(e) => set('title', e.target.value)}
                    placeholder="Ej. Renovación del sonido del templo"
                  />
                </Field>
                <Field id="budget-category" label="Categoría">
                  <input
                    id="budget-category"
                    name="budget_category"
                    className={inputClass}
                    value={form.category ?? ''}
                    onChange={(e) => set('category', e.target.value)}
                    placeholder="Equipos, infraestructura…"
                  />
                </Field>
                <Field id="budget-currency" label="Moneda">
                  <select
                    id="budget-currency"
                    name="budget_currency"
                    className={inputClass}
                    value={currency}
                    onChange={(e) => set('currency', e.target.value)}
                  >
                    <option value="USD">USD — Dólar</option>
                    <option value="COP">COP — Peso colombiano</option>
                    <option value="EUR">EUR — Euro</option>
                  </select>
                </Field>
                <Field id="budget-priority" label="Prioridad">
                  <select
                    id="budget-priority"
                    name="budget_priority"
                    className={inputClass}
                    value={form.priority}
                    onChange={(e) => set('priority', e.target.value)}
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                    <option value="critical">Crítica</option>
                  </select>
                </Field>
                <Field id="budget-status" label="Estado">
                  <select
                    id="budget-status"
                    name="budget_status"
                    className={inputClass}
                    value={form.status}
                    onChange={(e) => set('status', e.target.value)}
                  >
                    <option value="draft">Borrador</option>
                    <option value="review">En revisión</option>
                    <option value="approved">Aprobado</option>
                    <option value="rejected">Rechazado</option>
                    <option value="executed">Ejecutado</option>
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <SmartImageField
                    id="budget-cover"
                    name="budget_cover_url"
                    label="Imagen de portada"
                    value={form.cover_image_url ?? ''}
                    onChange={(url) => set('cover_image_url', url)}
                    folder="budgets"
                  />
                </div>
              </div>

              <Field id="budget-summary" label="Resumen ejecutivo">
                <textarea
                  id="budget-summary"
                  name="budget_summary"
                  className={`${inputClass} min-h-20 resize-y`}
                  value={form.summary ?? ''}
                  onChange={(e) => set('summary', e.target.value)}
                  placeholder="Una síntesis clara para presentarla en la reunión."
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['what_text', 'Qué'],
                  ['how_text', 'Cómo'],
                  ['why_text', 'Para qué'],
                ].map(([key, label]) => (
                  <Field key={key} id={`budget-${key}`} label={label}>
                    <textarea
                      id={`budget-${key}`}
                      name={`budget_${key}`}
                      className={`${inputClass} min-h-28 resize-y`}
                      value={String(form[key as keyof typeof form] ?? '')}
                      onChange={(e) => set(key, e.target.value)}
                    />
                  </Field>
                ))}
              </div>

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-slate-950 dark:text-white">Narrativa visual</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Combina texto, evidencia, videos, enlaces y comparaciones.
                    </p>
                  </div>
                  <Sparkles size={18} className="text-amber-500" />
                </div>
                <BlockBuilder blocks={form.blocks ?? []} onChange={(blocks) => set('blocks', blocks)} />
              </section>
            </div>

            <div className="space-y-4">
              <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-black text-slate-950 dark:text-white">Partidas y alternativas</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">El total se calcula automáticamente.</p>
                  </div>
                  <span className="text-lg font-black text-blue-600 dark:text-amber-400">
                    {formatMoney(total, currency)}
                  </span>
                </div>

                <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                  {form.items.map((item, index) => (
                    <div
                      key={item.id ?? index}
                      className={`rounded-2xl border p-3.5 ${
                        item.is_recommended
                          ? 'border-amber-400/50 bg-amber-500/5'
                          : 'border-slate-200/70 bg-slate-50/80 dark:border-white/10 dark:bg-slate-900/70'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Opción {index + 1}
                        </span>
                        <button
                          type="button"
                          aria-label="Eliminar partida"
                          onClick={() => set('items', form.items.filter((_, i) => i !== index))}
                          className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <input
                        id={`item-name-${index}`}
                        name={`item_name_${index}`}
                        aria-label={`Nombre de opción ${index + 1}`}
                        className={`${inputClass} mb-2`}
                        placeholder="Qué debemos comprar"
                        value={item.name}
                        onChange={(e) =>
                          set('items', form.items.map((v, i) => (i === index ? { ...v, name: e.target.value } : v)))
                        }
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          id={`item-qty-${index}`}
                          name={`item_qty_${index}`}
                          aria-label={`Cantidad opción ${index + 1}`}
                          className={inputClass}
                          type="number"
                          min="1"
                          placeholder="Cantidad"
                          value={item.quantity}
                          onChange={(e) =>
                            set('items', form.items.map((v, i) => (i === index ? { ...v, quantity: Number(e.target.value) } : v)))
                          }
                        />
                        <input
                          id={`item-price-${index}`}
                          name={`item_price_${index}`}
                          aria-label={`Precio unitario opción ${index + 1}`}
                          className={inputClass}
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Precio unitario"
                          value={item.unit_price}
                          onChange={(e) =>
                            set('items', form.items.map((v, i) => (i === index ? { ...v, unit_price: Number(e.target.value) } : v)))
                          }
                        />
                      </div>
                      <input
                        id={`item-vendor-${index}`}
                        name={`item_vendor_${index}`}
                        aria-label={`Proveedor opción ${index + 1}`}
                        className={`${inputClass} mt-2`}
                        placeholder="Proveedor o tienda"
                        value={item.vendor}
                        onChange={(e) =>
                          set('items', form.items.map((v, i) => (i === index ? { ...v, vendor: e.target.value } : v)))
                        }
                      />
                      <div className="mt-2.5 space-y-2">
                        <SmartImageField
                          id={`item-img-${index}`}
                          name={`item_img_${index}`}
                          label="Imagen de la opción"
                          value={item.image_url}
                          onChange={(url) =>
                            set('items', form.items.map((v, i) => (i === index ? { ...v, image_url: url } : v)))
                          }
                          folder="budgets"
                          compact
                        />
                        <input
                          id={`item-src-${index}`}
                          name={`item_src_${index}`}
                          aria-label={`URL fuente opción ${index + 1}`}
                          className={inputClass}
                          placeholder="URL fuente o tienda"
                          value={item.source_url}
                          onChange={(e) =>
                            set('items', form.items.map((v, i) => (i === index ? { ...v, source_url: e.target.value } : v)))
                          }
                        />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <label
                          htmlFor={`item-rec-${index}`}
                          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300"
                        >
                          <input
                            id={`item-rec-${index}`}
                            name={`item_rec_${index}`}
                            type="checkbox"
                            checked={item.is_recommended}
                            onChange={(e) =>
                              set('items', form.items.map((v, i) => (i === index ? { ...v, is_recommended: e.target.checked } : v)))
                            }
                            className="size-4 accent-amber-500"
                          />
                          Recomendada
                        </label>
                        {item.source_url && (
                          <a href={item.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                            <ExternalLink size={12} /> Fuente
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => set('items', [...form.items, { ...emptyBudgetItem(), currency }])}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-500/40 py-2.5 text-xs font-black text-blue-600 transition hover:bg-blue-500/5 dark:text-blue-300"
                >
                  <Plus size={15} /> Añadir alternativa
                </button>
              </section>

              <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 p-5 text-white shadow-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Total proyectado</p>
                <p className="mt-1 text-3xl font-black text-amber-400">{formatMoney(total, currency)}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => { void submit(); }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-black text-white transition hover:bg-blue-500 disabled:opacity-50"
                  >
                    <Save size={16} /> {saving ? 'Guardando…' : 'Guardar'}
                  </button>
                  {initial && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => { void handleDelete(); }}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2.5 text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-50"
                      aria-label="Eliminar propuesta"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
