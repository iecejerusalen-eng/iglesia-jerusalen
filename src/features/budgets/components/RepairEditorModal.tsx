import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Save, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import SmartImageField from '../../../components/common/SmartImageField';
import { useConfirmStore } from '../../../store/useConfirmStore';
import { deleteRepair, saveRepair } from '../services/budgetsService';
import type { BudgetProposal, MaintenanceRequest, RepairPriority, RepairStatus } from '../types';
import { inputClass } from '../styles';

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

interface RepairEditorModalProps {
  initial?: MaintenanceRequest;
  budgets: BudgetProposal[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function RepairEditorModal({ initial, budgets, onClose, onSaved }: RepairEditorModalProps) {
  const confirm = useConfirmStore((state) => state.confirm);
  const [form, setForm] = useState<Partial<MaintenanceRequest>>(
    initial ?? {
      title: '',
      status: 'pending',
      priority: 'medium',
      category: 'general',
      location: '',
      description: '',
      what_to_buy: '',
      estimated_cost: 0,
      currency: 'USD',
      vendor: '',
      evidence_urls: [],
      blocks: [],
      linked_budget_id: null,
    },
  );
  const [saving, setSaving] = useState(false);
  const [initialSnapshot] = useState(() => JSON.stringify(form));
  const isDirty = JSON.stringify(form) !== initialSnapshot;

  const requestClose = useCallback(async () => {
    if (saving) return;
    if (isDirty) {
      const ok = await confirm({
        title: 'Cambios sin guardar',
        message: '¿Deseas cerrar sin guardar los cambios en este arreglo?',
        confirmText: 'Descartar cambios',
        cancelText: 'Seguir editando',
        variant: 'warning',
      });
      if (!ok) return;
    }
    onClose();
  }, [confirm, isDirty, onClose, saving]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') void requestClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [requestClose]);

  const set = (key: string, value: unknown) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!form.title?.trim()) return toast.error('Escribe qué necesita arreglarse.');
    setSaving(true);
    try {
      await saveRepair(
        {
          title: form.title.trim(),
          status: (form.status ?? 'pending') as RepairStatus,
          priority: (form.priority ?? 'medium') as RepairPriority,
          category: form.category ?? 'general',
          location: form.location ?? '',
          description: form.description ?? '',
          what_to_buy: form.what_to_buy ?? '',
          estimated_cost: Number(form.estimated_cost ?? 0),
          currency: form.currency ?? 'USD',
          vendor: form.vendor ?? '',
          evidence_urls: form.evidence_urls ?? [],
          blocks: form.blocks ?? [],
          linked_budget_id: form.linked_budget_id ?? null,
          assigned_to: form.assigned_to ?? null,
        },
        initial?.id,
      );
      toast.success('Arreglo guardado.');
      await onSaved();
      onClose();
    } catch (error) {
      console.error('No se pudo guardar el arreglo', error);
      toast.error('No se pudo guardar el arreglo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initial) return;
    const ok = await confirm({
      title: 'Eliminar arreglo',
      message: `¿Seguro que deseas eliminar "${initial.title}"?\n\nEsta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger',
    });
    if (!ok) return;
    setSaving(true);
    try {
      await deleteRepair(initial.id);
      toast.success('Arreglo eliminado.');
      await onSaved();
      onClose();
    } catch (error) {
      console.error('No se pudo eliminar el arreglo', error);
      toast.error('No se pudo eliminar el arreglo.');
    } finally {
      setSaving(false);
    }
  };

  const evidenceUrl = form.evidence_urls?.[0] ?? '';

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-md">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="repair-editor-modal-title"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white/95 p-6 shadow-2xl dark:border-white/10 dark:bg-slate-950/95"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">
              Ficha operativa
            </p>
            <h2 id="repair-editor-modal-title" className="text-xl font-black text-slate-950 dark:text-white">
              {initial ? 'Editar arreglo' : 'Registrar arreglo'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => { void requestClose(); }}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field id="repair-title" label="Qué se dañó" className="sm:col-span-2">
            <input
              id="repair-title"
              name="repair_title"
              className={inputClass}
              value={form.title ?? ''}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Ej. Interruptor del salón principal"
            />
          </Field>

          <Field id="repair-location" label="Lugar">
            <input
              id="repair-location"
              name="repair_location"
              className={inputClass}
              value={form.location ?? ''}
              onChange={(e) => set('location', e.target.value)}
              placeholder="Templo, oficina…"
            />
          </Field>

          <Field id="repair-category" label="Categoría">
            <input
              id="repair-category"
              name="repair_category"
              className={inputClass}
              value={form.category ?? ''}
              onChange={(e) => set('category', e.target.value)}
            />
          </Field>

          <Field id="repair-priority" label="Prioridad">
            <select
              id="repair-priority"
              name="repair_priority"
              className={inputClass}
              value={form.priority}
              onChange={(e) => set('priority', e.target.value)}
            >
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </Field>

          <Field id="repair-status" label="Estado">
            <select
              id="repair-status"
              name="repair_status"
              className={inputClass}
              value={form.status}
              onChange={(e) => set('status', e.target.value)}
            >
              <option value="pending">Pendiente</option>
              <option value="quoted">Cotizado</option>
              <option value="in_progress">En proceso</option>
              <option value="resolved">Resuelto</option>
            </select>
          </Field>

          <Field id="repair-buy" label="Qué comprar o hacer" className="sm:col-span-2">
            <textarea
              id="repair-buy"
              name="repair_what_to_buy"
              className={`${inputClass} min-h-20 resize-y`}
              value={form.what_to_buy ?? ''}
              onChange={(e) => set('what_to_buy', e.target.value)}
            />
          </Field>

          <Field id="repair-description" label="Descripción / evidencia" className="sm:col-span-2">
            <textarea
              id="repair-description"
              name="repair_description"
              className={`${inputClass} min-h-24 resize-y`}
              value={form.description ?? ''}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Qué ocurrió, desde cuándo y qué impacto tiene…"
            />
          </Field>

          <Field id="repair-cost" label="Costo estimado">
            <input
              id="repair-cost"
              name="repair_cost"
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              value={form.estimated_cost ?? 0}
              onChange={(e) => set('estimated_cost', Number(e.target.value))}
            />
          </Field>

          <Field id="repair-currency" label="Moneda">
            <select
              id="repair-currency"
              name="repair_currency"
              className={inputClass}
              value={form.currency ?? 'USD'}
              onChange={(e) => set('currency', e.target.value)}
            >
              <option value="USD">USD — Dólar</option>
              <option value="COP">COP — Peso colombiano</option>
              <option value="EUR">EUR — Euro</option>
            </select>
          </Field>

          <Field id="repair-vendor" label="Proveedor sugerido" className="sm:col-span-2">
            <input
              id="repair-vendor"
              name="repair_vendor"
              className={inputClass}
              value={form.vendor ?? ''}
              onChange={(e) => set('vendor', e.target.value)}
            />
          </Field>

          <div className="sm:col-span-2">
            <SmartImageField
              id="repair-evidence"
              name="repair_evidence"
              label="Foto de evidencia"
              value={evidenceUrl}
              onChange={(url) => set('evidence_urls', url ? [url] : [])}
              folder="repairs"
            />
          </div>

          <Field id="repair-budget" label="Vincular presupuesto" className="sm:col-span-2">
            <select
              id="repair-budget"
              name="repair_linked_budget"
              className={inputClass}
              value={form.linked_budget_id ?? ''}
              onChange={(e) => set('linked_budget_id', e.target.value || null)}
            >
              <option value="">Sin vincular</option>
              {budgets.map((budget) => (
                <option key={budget.id} value={budget.id}>
                  {budget.title}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            {initial && (
              <button
                type="button"
                disabled={saving}
                onClick={() => { void handleDelete(); }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
              >
                <Trash2 size={14} /> Eliminar
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-bold text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => { void submit(); }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} /> {saving ? 'Guardando…' : 'Guardar arreglo'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
