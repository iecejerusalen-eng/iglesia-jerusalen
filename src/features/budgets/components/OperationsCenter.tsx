import React, { useEffect, useState } from 'react';
import { Boxes, ClipboardList, Plus, RefreshCw, ShieldCheck, ShoppingCart, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { createAsset, createOrder, createWorkOrder, listAssets, listOrders, listWorkOrders } from '../services/operationsService';
import ApprovalQueue from './ApprovalQueue';
import type { ChurchAsset, MaintenanceWorkOrder, ProcurementOrder } from '../operationsTypes';
import type { BudgetProposal, MaintenanceRequest } from '../types';

type OperationsView = 'overview' | 'orders' | 'assets' | 'workorders';
const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 dark:border-white/10 dark:bg-slate-900 dark:text-white';
const labels: Record<string, string> = { 
  requested: 'Solicitada', 
  approved: 'Aprobada', 
  ordered: 'Ordenada', 
  partially_received: 'Parcial', 
  received: 'Recibida', 
  cancelled: 'Cancelada', 
  open: 'Abierta', 
  scheduled: 'Programada', 
  in_progress: 'En proceso', 
  blocked: 'Bloqueada', 
  completed: 'Completada', 
  cancelled_work: 'Cancelada', 
  active: 'Activa', 
  in_repair: 'En reparación', 
  retired: 'Retirada', 
  lost: 'Perdida' 
};

function SmallBadge({ value }: { value: string }) { 
  return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-black text-slate-600 dark:bg-white/10 dark:text-slate-300">{labels[value] ?? value}</span>; 
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) { 
  return (
    <div className="block">
      <label htmlFor={id} className="mb-1.5 block text-[10px] font-black uppercase tracking-[.12em] text-slate-500 dark:text-slate-400">
        {label}
      </label>
      {children}
    </div>
  ); 
}

export default function OperationsCenter({ view, budgets, repairs, searchQuery = '', onChanged }: { view: OperationsView; budgets: BudgetProposal[]; repairs: MaintenanceRequest[]; searchQuery?: string; onChanged?: () => Promise<void> }) {
  const [orders, setOrders] = useState<ProcurementOrder[]>([]); 
  const [assets, setAssets] = useState<ChurchAsset[]>([]); 
  const [workOrders, setWorkOrders] = useState<MaintenanceWorkOrder[]>([]); 
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState<'order' | 'asset' | 'work' | null>(null);

  const refresh = async () => { 
    setLoading(true);
    setLoadError(false);
    try { 
      const [nextOrders, nextAssets, nextWork] = await Promise.all([listOrders(), listAssets(), listWorkOrders()]); 
      setOrders(nextOrders); 
      setAssets(nextAssets); 
      setWorkOrders(nextWork); 
    } catch (error) { 
      console.error('No se pudo cargar el centro operativo', error);
      setLoadError(true);
      toast.error('No se pudo cargar la información operativa.'); 
    } finally { 
      setLoading(false); 
    } 
  };

  useEffect(() => { const timer = window.setTimeout(() => { void refresh(); }, 0); return () => window.clearTimeout(timer); }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrders = normalizedQuery
    ? orders.filter((o) => `${o.order_number} ${o.vendor ?? ''} ${labels[o.status] ?? o.status}`.toLowerCase().includes(normalizedQuery))
    : orders;
  const filteredAssets = normalizedQuery
    ? assets.filter((a) => `${a.name} ${a.location ?? ''} ${a.asset_type} ${a.brand ?? ''} ${a.model ?? ''}`.toLowerCase().includes(normalizedQuery))
    : assets;
  const filteredWorkOrders = normalizedQuery
    ? workOrders.filter((w) => `${labels[w.status] ?? w.status} ${w.scheduled_for ?? ''}`.toLowerCase().includes(normalizedQuery))
    : workOrders;

  const [now] = useState(() => Date.now());
  const openWork = workOrders.filter((item) => !['completed', 'cancelled'].includes(item.status)).length; 
  const expected = orders.filter((item) => !['received', 'cancelled'].includes(item.status)).length; 
  const warranty = assets.filter((item) => item.warranty_until && new Date(item.warranty_until).getTime() > now && new Date(item.warranty_until).getTime() < now + 45 * 86400000).length; 
  const summaryCards: Array<{ icon: React.ComponentType<{ size?: number; className?: string }>; value: number; label: string }> = [
    { icon: ShoppingCart, value: expected, label: 'Compras abiertas' }, 
    { icon: Wrench, value: openWork, label: 'Trabajos pendientes' }, 
    { icon: Boxes, value: assets.length, label: 'Activos registrados' }, 
    { icon: ShieldCheck, value: warranty, label: 'Garantías por vencer' }
  ];

  if (loading) return <div role="status" className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500 dark:bg-white/[.04]">Cargando centro operativo…</div>;
  if (loadError) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-8 text-center">
        <p className="text-sm font-bold text-rose-700 dark:text-rose-200">No se pudo cargar la información operativa.</p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <RefreshCw size={14} aria-hidden="true" /> Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-primary dark:text-white">
            {view === 'overview' ? 'Centro operativo' : view === 'orders' ? 'Órdenes de compra' : view === 'assets' ? 'Activos de la iglesia' : 'Órdenes de trabajo'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">Seguimiento desde la aprobación hasta el cierre.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void refresh()} className="rounded-xl border border-slate-200 p-2.5 text-slate-500 dark:border-white/10" aria-label="Actualizar">
            <RefreshCw size={16} />
          </button>
          <button type="button" onClick={() => setModal(view === 'orders' ? 'order' : view === 'assets' ? 'asset' : 'work')} className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-black text-white">
            <Plus size={16} />{view === 'orders' ? 'Nueva orden' : view === 'assets' ? 'Nuevo activo' : 'Nueva orden de trabajo'}
          </button>
        </div>
      </div>

      {view === 'overview' && (
        <>
          <ApprovalQueue budgets={budgets} onChanged={onChanged ?? refresh} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map(({ icon: Icon, value, label }) => (
              <div key={label} className="rounded-2xl border border-white/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[.04]">
                <Icon size={18} className="mb-3 text-gold" />
                <p className="text-2xl font-black text-primary dark:text-white">{value}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{String(label)}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/80 bg-white p-5 dark:border-white/10 dark:bg-white/[.04]">
              <div className="mb-4 flex items-center gap-2">
                <ClipboardList size={18} className="text-gold" />
                <h3 className="font-black text-primary dark:text-white">Flujo de decisiones</h3>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold text-slate-500">
                <div className="rounded-xl bg-slate-100 p-3 dark:bg-white/5">
                  <b className="block text-xl text-primary dark:text-white">{budgets.filter((b) => b.status === 'draft').length}</b>Borradores
                </div>
                <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-400/10">
                  <b className="block text-xl text-amber-700 dark:text-amber-300">{budgets.filter((b) => b.status === 'review').length}</b>Revisión
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-400/10">
                  <b className="block text-xl text-emerald-700 dark:text-emerald-300">{budgets.filter((b) => b.status === 'approved').length}</b>Aprobados
                </div>
                <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-400/10">
                  <b className="block text-xl text-rose-700 dark:text-rose-300">{repairs.filter((r) => r.priority === 'urgent').length}</b>Urgentes
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-primary to-[#172e70] p-5 text-white">
              <p className="text-[10px] font-black uppercase tracking-[.16em] text-gold">Siguiente mejora</p>
              <h3 className="mt-2 text-xl font-black">Todo conectado</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">Cada presupuesto aprobado podrá convertirse en una orden, cada activo tendrá historial y cada arreglo dejará evidencia antes/después.</p>
            </div>
          </div>
        </>
      )}

      {view === 'orders' && (
        <div className="overflow-hidden rounded-2xl border border-white/80 bg-white dark:border-white/10 dark:bg-white/[.04]">
          <div className="grid grid-cols-[1fr_.8fr_.8fr_.7fr] gap-3 border-b border-slate-100 px-5 py-3 text-[10px] font-black uppercase text-slate-400 dark:border-white/10">
            <span>Orden</span><span>Proveedor</span><span>Estado</span><span>Total</span>
          </div>
          {filteredOrders.map((order) => (
            <div key={order.id} className="grid grid-cols-[1fr_.8fr_.8fr_.7fr] gap-3 border-b border-slate-100 px-5 py-4 text-sm dark:border-white/10">
              <div>
                <b className="text-primary dark:text-white">{order.order_number}</b>
                <p className="text-xs text-slate-500">{order.expected_at ? `Entrega: ${order.expected_at}` : 'Sin fecha de entrega'}</p>
              </div>
              <span className="text-slate-600 dark:text-slate-300">{order.vendor || 'Pendiente'}</span>
              <SmallBadge value={order.status} />
              <b className="text-primary dark:text-gold">{new Intl.NumberFormat('es-EC', { style: 'currency', currency: order.currency || 'USD' }).format(order.total)}</b>
            </div>
          ))}
          {filteredOrders.length === 0 && <Empty text={normalizedQuery ? 'No hay órdenes que coincidan con tu búsqueda.' : 'Todavía no hay órdenes de compra.'} />}
        </div>
      )}

      {view === 'assets' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((asset) => (
            <div key={asset.id} className="rounded-2xl border border-white/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[.04]">
              <div className="mb-4 flex items-start justify-between">
                <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary dark:text-gold"><Boxes size={20} /></div>
                <SmallBadge value={asset.status} />
              </div>
              <h3 className="font-black text-primary dark:text-white">{asset.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{asset.location || 'Ubicación pendiente'} · {asset.asset_type}</p>
              <p className="mt-3 text-xs text-slate-400">{asset.brand} {asset.model} {asset.serial_number ? `· ${asset.serial_number}` : ''}</p>
            </div>
          ))}
          {filteredAssets.length === 0 && <Empty text={normalizedQuery ? 'No hay activos que coincidan con tu búsqueda.' : 'Registra los equipos y espacios que quieres proteger y mantener.'} />}
        </div>
      )}

      {view === 'workorders' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredWorkOrders.map((work) => (
            <div key={work.id} className="rounded-2xl border border-white/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[.04]">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2"><Wrench size={17} className="text-gold" /><h3 className="font-black text-primary dark:text-white">Orden de trabajo</h3></div>
                <SmallBadge value={work.status} />
              </div>
              <p className="mt-3 text-sm text-slate-500">{work.scheduled_for ? `Programada: ${new Date(work.scheduled_for).toLocaleString('es-EC')}` : 'Sin programación'}</p>
              <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/10">
                <span>Materiales: {work.materials_cost.toLocaleString('es-EC')}</span>
                <span>Mano de obra: {work.labor_cost.toLocaleString('es-EC')}</span>
              </div>
            </div>
          ))}
          {filteredWorkOrders.length === 0 && <Empty text={normalizedQuery ? 'No hay órdenes de trabajo que coincidan con tu búsqueda.' : 'Convierte los arreglos en órdenes de trabajo con responsable y fecha.'} />}
        </div>
      )}

      {modal === 'order' && <OrderModal budgets={budgets} onClose={() => setModal(null)} onSaved={refresh} />}
      {modal === 'asset' && <AssetModal onClose={() => setModal(null)} onSaved={refresh} />}
      {modal === 'work' && <WorkModal repairs={repairs} assets={assets} onClose={() => setModal(null)} onSaved={refresh} />}
    </div>
  );
}

function Empty({ text }: { text: string }) { 
  return <div className="col-span-full p-12 text-center text-sm text-slate-500">{text}</div>; 
}

function ModalShell({ title, titleId, children, onClose }: { title: string; titleId: string; children: React.ReactNode; onClose: () => void }) { 
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-[1.75rem] bg-white p-5 shadow-2xl dark:bg-slate-950"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id={titleId} className="text-xl font-black text-primary dark:text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  ); 
}

function OrderModal({ budgets, onClose, onSaved }: { budgets: BudgetProposal[]; onClose: () => void; onSaved: () => Promise<void> }) { 
  const [form, setForm] = useState<{
    proposal_id: string;
    order_number: string;
    vendor: string;
    expected_at: string | null;
    subtotal: number;
    tax: number;
    notes: string;
  }>(() => ({ 
    proposal_id: budgets[0]?.id ?? '', 
    order_number: `OC-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`, 
    vendor: '', 
    expected_at: null, 
    subtotal: 0, 
    tax: 0, 
    notes: '' 
  })); 
  const [saving, setSaving] = useState(false); 

  const submit = async () => { 
    setSaving(true); 
    try { 
      await createOrder({ ...form, total: form.subtotal + form.tax, currency: 'USD' }); 
      toast.success('Orden creada.'); 
      await onSaved(); 
      onClose(); 
    } catch (error) { 
      console.error('No se pudo crear la orden', error); 
      toast.error('No se pudo crear la orden.'); 
    } finally { 
      setSaving(false); 
    } 
  }; 

  return (
    <ModalShell title="Nueva orden de compra" titleId="order-modal-title" onClose={onClose}>
      <div className="space-y-3">
        <Field id="order-proposal" label="Presupuesto">
          <select id="order-proposal" name="proposal_id" className={inputClass} value={form.proposal_id} onChange={(e) => setForm({ ...form, proposal_id: e.target.value })}>
            {budgets.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </Field>
        <Field id="order-vendor" label="Proveedor">
          <input id="order-vendor" name="vendor" className={inputClass} value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="order-subtotal" label="Subtotal (USD)">
            <input id="order-subtotal" name="subtotal" className={inputClass} type="number" min="0" value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: Number(e.target.value) })} />
          </Field>
          <Field id="order-tax" label="Impuestos (USD)">
            <input id="order-tax" name="tax" className={inputClass} type="number" min="0" value={form.tax} onChange={(e) => setForm({ ...form, tax: Number(e.target.value) })} />
          </Field>
        </div>
        <Field id="order-expected-at" label="Fecha esperada">
          <input id="order-expected-at" name="expected_at" className={inputClass} type="date" value={form.expected_at ?? ''} onChange={(e) => setForm({ ...form, expected_at: e.target.value || null })} />
        </Field>
        <button type="button" disabled={saving || !form.proposal_id} onClick={() => void submit()} className="w-full cursor-pointer rounded-xl bg-primary py-3 text-sm font-black text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50">
          {saving ? 'Guardando…' : 'Crear orden'}
        </button>
      </div>
    </ModalShell>
  ); 
}

function AssetModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => Promise<void> }) { 
  const [form, setForm] = useState<{
    name: string;
    asset_type: string;
    location: string;
    brand: string;
    model: string;
    serial_number: string | null;
    purchase_date: string | null;
    warranty_until: string | null;
    purchase_cost: number;
    currency: string;
    image_url: string | null;
  }>({ 
    name: '', 
    asset_type: 'general', 
    location: '', 
    brand: '', 
    model: '', 
    serial_number: null, 
    purchase_date: null, 
    warranty_until: null, 
    purchase_cost: 0, 
    currency: 'USD', 
    image_url: null 
  }); 
  const [saving, setSaving] = useState(false); 

  const submit = async () => { 
    setSaving(true); 
    try { 
      await createAsset(form); 
      toast.success('Activo registrado.'); 
      await onSaved(); 
      onClose(); 
    } catch (error) { 
      console.error('No se pudo crear el activo', error); 
      toast.error('No se pudo crear el activo.'); 
    } finally { 
      setSaving(false); 
    } 
  }; 

  return (
    <ModalShell title="Registrar activo" titleId="asset-modal-title" onClose={onClose}>
      <div className="space-y-3">
        <Field id="asset-name" label="Nombre">
          <input id="asset-name" name="name" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej. Consola de sonido" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="asset-type" label="Tipo">
            <input id="asset-type" name="asset_type" className={inputClass} value={form.asset_type} onChange={(e) => setForm({ ...form, asset_type: e.target.value })} />
          </Field>
          <Field id="asset-location" label="Ubicación">
            <input id="asset-location" name="location" className={inputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </Field>
          <Field id="asset-brand" label="Marca">
            <input id="asset-brand" name="brand" className={inputClass} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </Field>
          <Field id="asset-model" label="Modelo">
            <input id="asset-model" name="model" className={inputClass} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          </Field>
        </div>
        <Field id="asset-serial" label="Número de serie">
          <input id="asset-serial" name="serial_number" className={inputClass} value={form.serial_number ?? ''} onChange={(e) => setForm({ ...form, serial_number: e.target.value || null })} />
        </Field>
        <button type="button" disabled={saving || !form.name.trim()} onClick={() => void submit()} className="w-full cursor-pointer rounded-xl bg-primary py-3 text-sm font-black text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50">
          {saving ? 'Guardando…' : 'Registrar activo'}
        </button>
      </div>
    </ModalShell>
  ); 
}

function WorkModal({ repairs, assets, onClose, onSaved }: { repairs: MaintenanceRequest[]; assets: ChurchAsset[]; onClose: () => void; onSaved: () => Promise<void> }) { 
  const [form, setForm] = useState<{
    request_id: string | null;
    asset_id: string | null;
    assigned_to: string | null;
    scheduled_for: string | null;
    currency: string;
  }>({ 
    request_id: repairs[0]?.id ?? null, 
    asset_id: assets[0]?.id ?? null, 
    assigned_to: null, 
    scheduled_for: null, 
    currency: 'USD' 
  }); 
  const [saving, setSaving] = useState(false); 

  const submit = async () => { 
    setSaving(true); 
    try { 
      await createWorkOrder({ 
        request_id: form.request_id, 
        asset_id: form.asset_id, 
        assigned_to: form.assigned_to, 
        scheduled_for: form.scheduled_for, 
        currency: form.currency 
      }); 
      toast.success('Orden de trabajo creada.'); 
      await onSaved(); 
      onClose(); 
    } catch (error) { 
      console.error('No se pudo crear la orden de trabajo', error); 
      toast.error('No se pudo crear la orden de trabajo.'); 
    } finally { 
      setSaving(false); 
    } 
  }; 

  return (
    <ModalShell title="Nueva orden de trabajo" titleId="work-modal-title" onClose={onClose}>
      <div className="space-y-3">
        <Field id="work-request" label="Arreglo relacionado">
          <select id="work-request" name="request_id" className={inputClass} value={form.request_id ?? ''} onChange={(e) => setForm({ ...form, request_id: e.target.value || null })}>
            <option value="">Sin vincular</option>
            {repairs.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </select>
        </Field>
        <Field id="work-asset" label="Activo relacionado">
          <select id="work-asset" name="asset_id" className={inputClass} value={form.asset_id ?? ''} onChange={(e) => setForm({ ...form, asset_id: e.target.value || null })}>
            <option value="">Sin vincular</option>
            {assets.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>
        <Field id="work-scheduled" label="Programar para">
          <input id="work-scheduled" name="scheduled_for" className={inputClass} type="datetime-local" value={form.scheduled_for ?? ''} onChange={(e) => setForm({ ...form, scheduled_for: e.target.value || null })} />
        </Field>
        <button type="button" disabled={saving} onClick={() => void submit()} className="w-full cursor-pointer rounded-xl bg-primary py-3 text-sm font-black text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50">
          {saving ? 'Guardando…' : 'Crear orden de trabajo'}
        </button>
      </div>
    </ModalShell>
  ); 
}
