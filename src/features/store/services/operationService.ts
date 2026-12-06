import { z } from 'zod';
import { supabase } from '../../../config/supabase';
import { callStore } from './checkoutService';

export const pickupSchema = z.object({ pickup_name:z.string().min(1).max(160),pickup_days:z.array(z.number().int().min(0).max(6)).min(1).max(7),pickup_start:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),pickup_end:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),pickup_notes:z.string().max(1000),timezone:z.literal('America/Guayaquil') });
export type PickupConfig = z.infer<typeof pickupSchema>;
const permission = z.object({view:z.boolean(),edit:z.boolean()});
const roleSchema = z.object({ name:z.string(),description:z.string().nullable(),color:z.string(),is_active:z.boolean(),updated_at:z.string(),permissions:z.record(z.string(),permission) });
const schema = z.object({config:pickupSchema,revision:z.number(),can_manage:z.boolean(),role:roleSchema});
export type StoreOperation = z.infer<typeof schema>;
export async function readStoreOperation() { return schema.parse(await callStore('operation_read',{})); }
export async function saveStoreOperation(data: StoreOperation) { return schema.parse(await callStore('operation_save',{revision:data.revision,config:data.config})); }
export async function saveFinanceRole(role: StoreOperation['role']) { const permissions=Object.fromEntries(Object.entries(role.permissions).filter(([key])=>key!=='dashboard')); return schema.parse(await callStore('operation_role_save',{...role,permissions})); }
export async function readPickupOptions() {
  const {data,error}=await supabase.from('store_pickup_options').select('pickup_name,pickup_days,pickup_start,pickup_end,pickup_notes,timezone').single();
  if(error) throw new Error('No se pudo consultar el retiro. Contacta con la iglesia antes de acudir.');
  const result=pickupSchema.safeParse(data);
  if(!result.success) throw new Error('Los datos de retiro necesitan revisión. Contacta con la iglesia antes de acudir.');
  return result.data;
}
export const pickupDays = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
export function describePickup(config: PickupConfig) { const days=config.pickup_days.length===7?'Todos los días':config.pickup_days.map(day=>pickupDays[day]).join(', '); return `${config.pickup_name} · ${days}, ${config.pickup_start}–${config.pickup_end} (hora de Ecuador)`; }
