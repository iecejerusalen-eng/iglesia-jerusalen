import { supabase } from '../../../config/supabase';
import type { BudgetItem, BudgetProposal, BudgetStatus, ContentBlock, MaintenanceRequest, RepairStatus } from '../types';

type BudgetPayload = Omit<
  BudgetProposal,
  'id' | 'created_at' | 'updated_at' | 'requested_by' | 'approved_by' | 'approved_at' | 'church_budget_items'
> & { items: BudgetItem[] };

type RepairPayload = Omit<
  MaintenanceRequest,
  'id' | 'created_at' | 'updated_at' | 'created_by' | 'resolved_at'
>;

const normaliseBudget = (row: BudgetProposal): BudgetProposal => ({
  ...row,
  blocks: Array.isArray(row.blocks) ? row.blocks : [],
  church_budget_items: Array.isArray(row.church_budget_items) ? row.church_budget_items : [],
});

export async function listBudgets(): Promise<BudgetProposal[]> {
  const { data, error } = await supabase
    .from('church_budget_proposals')
    .select('*, church_budget_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as BudgetProposal[]).map(normaliseBudget);
}

export async function listRepairs(): Promise<MaintenanceRequest[]> {
  const { data, error } = await supabase
    .from('church_maintenance_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as unknown as MaintenanceRequest[]).map((row) => ({
    ...row,
    evidence_urls: Array.isArray(row.evidence_urls) ? row.evidence_urls : [],
    blocks: Array.isArray(row.blocks) ? row.blocks : [],
  }));
}

export async function saveBudget(payload: BudgetPayload, existingId?: string): Promise<void> {
  const { items, ...proposal } = payload;
  const { data, error } = existingId
    ? await supabase.from('church_budget_proposals').update(proposal).eq('id', existingId).select('id').single()
    : await supabase.from('church_budget_proposals').insert(proposal).select('id').single();
  if (error) throw error;
  const proposalId = existingId ?? (data as { id: string }).id;

  // Snapshot existing items so we can restore them if inserting the updated set fails.
  let previousItems: Record<string, unknown>[] = [];
  if (existingId) {
    const { data: existingRows } = await supabase
      .from('church_budget_items')
      .select('*')
      .eq('proposal_id', proposalId)
      .order('sort_order', { ascending: true });
    if (Array.isArray(existingRows)) {
      previousItems = existingRows as Record<string, unknown>[];
    }
  }

  const { error: deleteError } = await supabase.from('church_budget_items').delete().eq('proposal_id', proposalId);
  if (deleteError) throw deleteError;
  if (items.length === 0) return;

  // Map only editable columns so PostgREST never receives heterogeneous keys (id present vs missing).
  const rowsToInsert = items.map((item, index) => ({
    proposal_id: proposalId,
    name: item.name,
    description: item.description ?? '',
    quantity: item.quantity,
    unit_price: item.unit_price,
    currency: item.currency || proposal.currency || 'USD',
    vendor: item.vendor ?? '',
    image_url: item.image_url ?? '',
    comparison_label: item.comparison_label ?? '',
    is_recommended: Boolean(item.is_recommended),
    source_url: item.source_url ?? '',
    notes: item.notes ?? '',
    sort_order: index,
  }));

  const { error: itemsError } = await supabase.from('church_budget_items').insert(rowsToInsert);
  if (itemsError) {
    if (previousItems.length > 0) {
      await supabase.from('church_budget_items').insert(previousItems);
    }
    throw itemsError;
  }
}

export async function saveRepair(payload: RepairPayload, existingId?: string): Promise<void> {
  const query = existingId
    ? supabase.from('church_maintenance_requests').update(payload).eq('id', existingId)
    : supabase.from('church_maintenance_requests').insert(payload);
  const { error } = await query;
  if (error) throw error;
}

export async function deleteBudget(id: string): Promise<void> {
  const { error } = await supabase.from('church_budget_proposals').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteRepair(id: string): Promise<void> {
  const { error } = await supabase.from('church_maintenance_requests').delete().eq('id', id);
  if (error) throw error;
}

export async function updateBudgetStatus(id: string, status: BudgetStatus): Promise<void> {
  const { error } = await supabase.from('church_budget_proposals').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function updateRepairStatus(id: string, status: RepairStatus): Promise<void> {
  const patch: { status: RepairStatus; resolved_at?: string | null } = { status };
  if (status === 'resolved') patch.resolved_at = new Date().toISOString();
  else patch.resolved_at = null;
  const { error } = await supabase.from('church_maintenance_requests').update(patch).eq('id', id);
  if (error) throw error;
}

export const newBlock = (type: ContentBlock['type']): ContentBlock => ({
  id: crypto.randomUUID(),
  type,
  title: '',
  content: '',
  url: '',
  label: '',
  caption: '',
  tone: 'gold',
  columns: [
    { label: 'Opción A', value: '' },
    { label: 'Opción B', value: '' },
  ],
});
