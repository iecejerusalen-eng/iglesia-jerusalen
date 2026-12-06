import React, { useState } from 'react';
import type { CrmStage, CrmContact } from '../types';
import { User, Phone, Mail, Tag, Calendar, Users } from 'lucide-react';

interface KanbanBoardProps {
  canEdit?: boolean;
  stages: CrmStage[];
  contacts: CrmContact[];
  onStageChange: (contactId: string, newStageId: string) => Promise<void>;
  onContactClick: (contact: CrmContact) => void;
}

const SOURCE_LABELS: Record<CrmContact['source'], string> = {
  web_form: 'Formulario web',
  qr_checkin: 'Registro con QR',
  event: 'Evento',
  manual: 'Ingreso manual',
};

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  stages,
  contacts,
  onStageChange,
  onContactClick,
  canEdit = true,
}) => {
  const [draggedContactId, setDraggedContactId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, contactId: string) => {
    e.dataTransfer.setData('contactId', contactId);
    setDraggedContactId(contactId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStageId: string) => {
    e.preventDefault();
    if(!canEdit)return;
    const contactId = e.dataTransfer.getData('contactId') || draggedContactId;
    if (!contactId) return;

    try {
      await onStageChange(contactId, targetStageId);
    } catch {
      // The manager reports save errors and restores the server state.
    } finally {
      setDraggedContactId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stages.map((stage) => {
          const stageContacts = contacts.filter((c) => c.stage_id === stage.id);
          return (
            <div
              key={stage.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.id)}
              className="flex min-h-64 flex-col rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-700/50 dark:bg-slate-800/35 sm:min-h-80"
              aria-label={`${stage.name}: ${stageContacts.length} contactos`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-white/75 px-3 py-2 dark:bg-slate-900/70">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: stage.color }} aria-hidden="true" />
                  <h3 className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{stage.name}</h3>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200" aria-label={`${stageContacts.length} contactos`}>
                  {stageContacts.length}
                </span>
              </div>

              <div className="flex-1 space-y-2.5">
                {stageContacts.length === 0 ? (
                  <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300/80 px-3 py-5 text-center dark:border-slate-600">
                    <Users className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    <p className="text-xs text-slate-500 dark:text-slate-400">Aún no hay contactos en esta etapa</p>
                  </div>
                ) : null}
                {stageContacts.map((contact) => (
                  <button type="button"
                    key={contact.id}
                    draggable={canEdit}
                    onDragStart={(e) => handleDragStart(e, contact.id)}
                    onDragEnd={() => setDraggedContactId(null)}
                    onClick={() => onContactClick(contact)}
                    aria-label={`Ver contacto ${contact.first_name} ${contact.last_name || ''}`}
                    className={`min-h-11 w-full rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-[border-color,box-shadow,opacity] hover:border-blue-400/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 ${canEdit ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${draggedContactId === contact.id ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                        <User className="w-3.5 h-3.5 text-blue-500" />
                        <span className="break-words">{contact.first_name} {contact.last_name || ''}</span>
                      </h4>
                    </div>

                    <div className="mt-2 text-xs text-slate-500 space-y-1">
                      {contact.email && (
                        <div className="flex min-w-0 items-center gap-1">
                          <Mail className="w-3 h-3" />
                          <span className="truncate" title={contact.email}>{contact.email}</span>
                        </div>
                      )}
                      {contact.phone && (
                        <div className="flex min-w-0 items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span className="truncate">{contact.phone}</span>
                        </div>
                      )}
                    </div>

                    {contact.tags && contact.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {contact.tags.map((tag) => (
                          <span
                            key={`${contact.id}-${tag}`}
                            className="text-[10px] bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded flex items-center gap-0.5"
                          >
                            <Tag className="w-2.5 h-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(contact.created_at).toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                      <span>{SOURCE_LABELS[contact.source] || 'Otro origen'}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {stages.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100">
          Este embudo todavía no tiene etapas configuradas.
        </div>
      ) : null}
    </div>
  );
};
