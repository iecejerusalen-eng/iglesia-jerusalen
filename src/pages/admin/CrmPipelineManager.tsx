import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KanbanBoard } from '../../features/crm-pipeline/components/KanbanBoard';
import { crmService } from '../../features/crm-pipeline/services/crmService';
import type { CrmPipeline, CrmContact, CrmStage } from '../../features/crm-pipeline/types';
import { Users, Plus, Sparkles, X, Phone, Mail, User, Search, RefreshCw, AlertCircle, UserRoundCheck } from 'lucide-react';
import { toast } from 'sonner';
import { usePermissions } from '../../hooks/usePermissions';

const DEFAULT_STAGES: CrmStage[] = [
  { id: 'new_guest', name: 'Visitante Nuevo', color: '#3B82F6' },
  { id: 'contacted', name: 'Contactado', color: '#8B5CF6' },
  { id: 'connected', name: 'En Conexión', color: '#10B981' },
  { id: 'member', name: 'Miembro', color: '#F59E0B' },
  { id: 'servant', name: 'Servidor', color: '#EC4899' },
];

export default function CrmPipelineManager() {
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission('crm_pipeline', 'edit');
  const [pipelines, setPipelines] = useState<CrmPipeline[]>([]);
  const [activePipeline, setActivePipeline] = useState<CrmPipeline | null>(null);
  const [contacts, setContacts] = useState<CrmContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [isNewContactModalOpen, setIsNewContactModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<CrmContact | null>(null);
  const requestId = useRef(0);
  const activePipelineRef = useRef<CrmPipeline | null>(null);

  const [newContactData, setNewContactData] = useState<Partial<CrmContact>>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    source: 'web_form',
    stage_id: 'new_guest',
    notes: '',
  });

  const loadData = useCallback(async (pipelineId?: string) => {
    const currentRequest = ++requestId.current;
    try {
      setLoading(true);
      setError(false);
      const pipeList = await crmService.getPipelines();
      if (currentRequest !== requestId.current) return;
      let selectedPipeline: CrmPipeline;
      if (pipeList.length > 0) {
        setPipelines(pipeList);
        selectedPipeline = pipeList.find((p) => p.id === pipelineId)
          || pipeList.find((p) => p.id === activePipelineRef.current?.id)
          || pipeList.find((p) => p.is_default)
          || pipeList[0];
      } else {
        selectedPipeline = {
          id: 'default-pipeline',
          name: 'Pipeline Principal de Asimilación',
          description: 'Ruta de seguimiento de visitantes hasta membresía',
          stages: DEFAULT_STAGES,
          is_default: true,
          created_at: new Date().toISOString(),
        };
        setPipelines([selectedPipeline]);
      }
      activePipelineRef.current = selectedPipeline;
      setActivePipeline(selectedPipeline);
      setNewContactData((previous) => ({
        ...previous,
        stage_id: selectedPipeline.stages.some((stage) => stage.id === previous.stage_id)
          ? previous.stage_id
          : selectedPipeline.stages[0]?.id || DEFAULT_STAGES[0].id,
      }));
      const contactList = await crmService.getContacts(selectedPipeline.id === 'default-pipeline' ? undefined : selectedPipeline.id);
      if (currentRequest !== requestId.current) return;
      setContacts(contactList);
    } catch (err) {
      if (currentRequest !== requestId.current) return;
      console.error('Error cargando CRM pipeline:', err);
      setError(true);
      setContacts([]);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await loadData();
    };
    void load();
  }, [loadData]);

  const handleStageChange = async (contactId: string, newStageId: string) => {
    if (!canEdit) return;
    try {
      setContacts((prev) => prev.map((c) => (c.id === contactId ? { ...c, stage_id: newStageId } : c)));
      await crmService.updateContactStage(contactId, newStageId);
      toast.success('Etapa actualizada');
    } catch (error) {
      console.error('No se pudo actualizar etapa', error);
      toast.error('No se pudo completar el cambio de etapa');
      await loadData(activePipeline?.id);
      throw error;
    }
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (!newContactData.first_name) {
      return toast.error('El nombre es obligatorio');
    }

    try {
      await crmService.createContact({
        ...newContactData,
        pipeline_id: activePipeline?.id !== 'default-pipeline' ? activePipeline?.id : undefined,
      });
      toast.success('Contacto agregado al CRM');
      setIsNewContactModalOpen(false);
      setNewContactData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        source: 'web_form',
        stage_id: currentStages[0]?.id || DEFAULT_STAGES[0].id,
        notes: '',
      });
      await loadData(activePipeline?.id);
    } catch (err) {
      console.error(err);
      toast.error('Error al guardar el contacto');
    }
  };

  const currentStages = activePipeline?.stages || DEFAULT_STAGES;
  const filteredContacts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('es');
    if (!term) return contacts;
    return contacts.filter((contact) => [contact.first_name, contact.last_name, contact.email, contact.phone, contact.source, ...(contact.tags || [])]
      .some((value) => value?.toLocaleLowerCase('es').includes(term)));
  }, [contacts, search]);

  return (
    <div className="relative min-h-full space-y-6 text-slate-800 dark:text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(199,157,63,0.10),transparent_35%)]" aria-hidden="true" />
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/70 bg-white/75 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 sm:p-6 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-600 text-white shadow-lg shadow-blue-900/20">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Comunidad · Seguimiento</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">CRM de visitantes</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">Acompaña cada contacto desde su primera visita y mantén visible su avance.</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {pipelines.length > 1 && (
            <select
              aria-label="Seleccionar embudo"
              value={activePipeline?.id}
              onChange={(e) => { void loadData(e.target.value); }}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            >
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}

          <button
            disabled={!canEdit}
            type="button"
            onClick={() => setIsNewContactModalOpen(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-2.5 font-bold text-white shadow-lg shadow-blue-900/20 transition-colors hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus className="w-5 h-5" />
            Agregar Contacto
          </button>
        </div>
      </div>

      <section aria-label="Resumen del embudo" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/50">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blue-500/10 text-blue-700 dark:text-blue-300"><Users size={20} aria-hidden="true" /></span>
          <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Contactos</p><p className="mt-0.5 text-xl font-bold tabular-nums text-slate-900 dark:text-white">{loading ? '—' : contacts.length}</p></div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/50">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-church-gold-emphasis-soft text-church-gold-emphasis"><UserRoundCheck size={20} aria-hidden="true" /></span>
          <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Etapas del recorrido</p><p className="mt-0.5 text-xl font-bold tabular-nums text-slate-900 dark:text-white">{currentStages.length}</p></div>
        </div>
      </section>

      {/* Main Kanban Board Container */}
      <section aria-label="Embudo de visitantes" className="rounded-3xl border border-white/70 bg-white/65 p-4 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/45 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">{activePipeline?.name || 'Recorrido de visitantes'}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{activePipeline?.description || 'Busca personas y revisa el estado de cada etapa.'}</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block sm:min-w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar nombre, teléfono o correo" aria-label="Buscar contactos" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-slate-900 dark:text-white" />
            </label>
            <button type="button" onClick={() => { void loadData(activePipeline?.id); }} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800" aria-label="Actualizar contactos">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} aria-hidden="true" /><span>Actualizar</span>
            </button>
          </div>
        </div>
        {loading ? (
          <div aria-label="Cargando contactos" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {currentStages.slice(0, 3).map((stage) => <div key={stage.id} className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/70 dark:border-white/10 dark:bg-white/5" />)}
          </div>
        ) : error ? (
          <div role="alert" className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-400/20 dark:bg-rose-400/10 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3"><AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-700 dark:text-rose-300" aria-hidden="true" /><div><h3 className="font-semibold text-rose-950 dark:text-rose-100">No se pudieron cargar los contactos</h3><p className="mt-1 text-sm text-rose-800 dark:text-rose-200">Revisa tu conexión o tus permisos y vuelve a intentar.</p></div></div>
            <button type="button" onClick={() => { void loadData(activePipeline?.id); }} className="min-h-11 shrink-0 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500">Reintentar</button>
          </div>
        ) : (
          <>
            {filteredContacts.length === 0 ? <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-950 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-100" role="status">{contacts.length === 0 ? 'Aún no hay contactos en este embudo. Agrega el primero para comenzar el seguimiento.' : `No encontramos contactos que coincidan con “${search.trim()}”.`}</div> : null}
            <KanbanBoard canEdit={canEdit} stages={currentStages} contacts={filteredContacts} onStageChange={handleStageChange} onContactClick={(contact) => setSelectedContact(contact)} />
          </>
        )}
      </section>

      {/* Contact Details Modal */}
      {selectedContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedContact(null); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="crm-contact-title" className="max-h-[90dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/10 pb-3">
              <h3 id="crm-contact-title" className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-500" />
                {selectedContact.first_name} {selectedContact.last_name}
              </h3>
              <button
                type="button"
                aria-label="Cerrar detalles del contacto"
                onClick={() => setSelectedContact(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
              {selectedContact.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-indigo-500" />
                  <span>{selectedContact.email}</span>
                </div>
              )}
              {selectedContact.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>{selectedContact.phone}</span>
                </div>
              )}
              {selectedContact.source && (
                <div className="text-xs text-gray-500">
                  Origen: <span className="font-semibold">{selectedContact.source}</span>
                </div>
              )}
              {selectedContact.notes && (
                <div className="bg-gray-50 dark:bg-slate-800 p-3 rounded-xl text-xs italic">
                  "{selectedContact.notes}"
                </div>
              )}
            </div>

            <div className="pt-2">
              <label className="mb-3 block text-sm text-slate-700 dark:text-slate-200">Etapa<select disabled={!canEdit} value={selectedContact.stage_id} onChange={async (event) => { try { await handleStageChange(selectedContact.id, event.target.value); setSelectedContact(null); } catch { /* El error ya se comunica en handleStageChange. */ } }} className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/15 dark:bg-slate-950">{currentStages.map(stage=><option key={stage.id} value={stage.id}>{stage.name}</option>)}</select></label>
              <button
                onClick={() => setSelectedContact(null)}
                className="w-full py-2 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-xl font-bold text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Contact Modal */}
      {isNewContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full border border-gray-200 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/10 pb-3">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                Nuevo Contacto de Visitante
              </h3>
              <button
                onClick={() => setIsNewContactModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={newContactData.first_name}
                    onChange={(e) =>
                      setNewContactData({ ...newContactData, first_name: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={newContactData.last_name || ''}
                    onChange={(e) =>
                      setNewContactData({ ...newContactData, last_name: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newContactData.email || ''}
                    onChange={(e) =>
                      setNewContactData({ ...newContactData, email: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={newContactData.phone || ''}
                    onChange={(e) =>
                      setNewContactData({ ...newContactData, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
                  Etapa Inicial
                </label>
                <select
                  value={newContactData.stage_id}
                  onChange={(e) =>
                    setNewContactData({ ...newContactData, stage_id: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl text-sm"
                >
                  {currentStages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
                  Notas de primera visita
                </label>
                <textarea
                  rows={3}
                  value={newContactData.notes || ''}
                  onChange={(e) =>
                    setNewContactData({ ...newContactData, notes: e.target.value })
                  }
                  placeholder="Petición de oración o interés conversado..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-white/10 rounded-xl text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewContactModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-gray-600 dark:text-gray-400"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-md"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
