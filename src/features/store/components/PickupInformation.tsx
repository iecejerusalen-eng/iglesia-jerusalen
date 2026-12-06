import { useQuery } from '@tanstack/react-query';
import { describePickup,readPickupOptions } from '../services/operationService';
export default function PickupInformation() {
  const query=useQuery({queryKey:['public-store-pickup'],queryFn:readPickupOptions,retry:false,staleTime:60000});
  return <aside className="my-4 rounded-xl border border-slate-200 p-4 text-sm text-slate-900 dark:text-white dark:border-white/15" aria-label="Información de retiro"><h3 className="font-bold">Retiro en iglesia</h3>{query.isPending?<p role="status">Consultando horario de retiro…</p>:query.isError?<p role="alert">{query.error.message} <button type="button" className="min-h-11 underline" onClick={()=>{void query.refetch();}}>Reintentar horario</button></p>:<><p>{describePickup(query.data)}</p>{query.data.pickup_notes&&<p className="mt-2 whitespace-pre-wrap">{query.data.pickup_notes}</p>}</>}</aside>;
}
