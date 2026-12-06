import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import { readStoreOperation,saveFinanceRole,saveStoreOperation,pickupDays } from '../services/operationService';
import type { StoreOperation } from '../services/operationService';

const input='mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-transparent p-3 text-sm dark:border-white/20 dark:[color-scheme:dark]';
const button='min-h-11 rounded-xl bg-blue-700 px-4 py-2 font-bold text-white disabled:opacity-50';
export default function StoreOperationSettings() {
  const userId=useAuthStore(s=>s.user?.id);
  const query=useQuery({queryKey:['store-operation',userId],queryFn:readStoreOperation,retry:false});
  return <section className="space-y-4 rounded-3xl border border-white/70 text-slate-900 dark:text-white bg-white/70 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60" aria-label="Operación y rol financiero">
    <h2 className="font-serif text-xl font-bold">Retiro y encargado de finanzas</h2>
    <p className="text-sm">El admin y el editor general pueden personalizar el retiro y este rol. Los permisos cambian al renovar la sesión; no se asignan personas automáticamente.</p>
    {query.isPending?<p role="status">Consultando configuración…</p>:query.isError?<div role="alert"><p>{query.error.message}</p><button type="button" className={button} onClick={()=>{void query.refetch();}}>Reintentar configuración</button></div>:<OperationEditor key={userId+':'+query.data.revision+':'+query.data.role.updated_at} initial={query.data} onSaved={()=>query.refetch()} />}
  </section>;
}
function OperationEditor({initial,onSaved}:{initial:StoreOperation;onSaved:()=>Promise<unknown>}) {
  const [data,setData]=useState(initial),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const cache=useQueryClient();
  const config=data.config,role=data.role;
  const save=async(financial=false)=>{setBusy(true);setError('');setMessage('');try{const result=financial?await saveFinanceRole(role):await saveStoreOperation(data);setData(current=>financial?{...result,config:current.config}:{...result,role:current.role});setMessage('Cambios guardados y registrados.');if(!financial)await cache.invalidateQueries({queryKey:['public-store-pickup']});}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar');}finally{setBusy(false);}};
  const setConfig=(patch:Partial<typeof config>)=>setData({...data,config:{...config,...patch}});
  const setRole=(patch:Partial<typeof role>)=>setData({...data,role:{...role,...patch}});
  return <div className="space-y-6 text-slate-900 dark:text-white">
    {!data.can_manage&&<p>Acceso de consulta. La edición está reservada al admin y al editor general autorizados.</p>}
    {error&&<p role="alert" className="text-red-700 dark:text-red-300">{error} <button type="button" className="underline" onClick={()=>{void onSaved();}}>Actualizar datos</button></p>}{message&&<p role="status">{message}</p>}
    <form onSubmit={e=>{e.preventDefault();void save();}}><fieldset disabled={busy||!data.can_manage} className="min-w-0 space-y-4">
      <label className="block text-sm">Punto de retiro<input className={input} required maxLength={160} value={config.pickup_name} onChange={e=>setConfig({pickup_name:e.target.value})}/></label>
      <div><p className="text-sm">Días de retiro</p><div className="mt-2 flex flex-wrap gap-3">{pickupDays.map((day,i)=><label key={day} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={config.pickup_days.includes(i)} onChange={e=>setConfig({pickup_days:e.target.checked?[...config.pickup_days,i].sort():config.pickup_days.filter(d=>d!==i)})}/>{day}</label>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2"><label>Desde<input type="time" required className={input} value={config.pickup_start} onChange={e=>setConfig({pickup_start:e.target.value})}/></label><label>Hasta<input type="time" required className={input} value={config.pickup_end} onChange={e=>setConfig({pickup_end:e.target.value})}/></label></div>
      <label className="block text-sm">Indicaciones de retiro<textarea className={input} maxLength={1000} value={config.pickup_notes} onChange={e=>setConfig({pickup_notes:e.target.value})}/></label><p className="text-xs">Hora de Ecuador. Los pedidos nuevos conservan sus condiciones; editar el horario no reescribe pedidos anteriores.</p>
      <button className={button}>Guardar retiro</button>
    </fieldset></form>
    <form onSubmit={e=>{e.preventDefault();void save(true);}}><fieldset disabled={busy||!data.can_manage} className="min-w-0 space-y-4 border-t pt-5 dark:border-white/10">
      <h3 className="font-bold">Rol personalizable de finanzas</h3><label className="block text-sm">Nombre del rol<input className={input} required minLength={2} maxLength={60} value={role.name} onChange={e=>setRole({name:e.target.value})}/></label>
      <label className="block text-sm">Descripción del rol<textarea className={input} maxLength={1000} value={role.description||''} onChange={e=>setRole({description:e.target.value})}/></label>
      <label className="flex min-h-11 items-center gap-3">Color del rol<input type="color" value={role.color} onChange={e=>setRole({color:e.target.value})}/></label><label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={role.is_active} onChange={e=>setRole({is_active:e.target.checked})}/>Rol activo</label>
      {Object.entries({finances:'Finanzas',orders:'Pedidos y pagos',products:'Productos e inventario de tienda',store_settings:'Configuración de tienda'}).map(([key,label])=><div key={key} className="flex flex-wrap items-center justify-between gap-3 border-b py-2 dark:border-white/10"><span className="text-sm">{label}</span><div className="flex gap-4">{(['view','edit'] as const).map(action=><label key={action} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" aria-label={`${action==='view'?'Ver':'Editar'} ${label}`} checked={role.permissions[key]?.[action]||false} onChange={e=>{const current=role.permissions[key]||{view:false,edit:false};setRole({permissions:{...role.permissions,[key]:{...current,[action]:e.target.checked,...(action==='edit'&&e.target.checked?{view:true}:{})}}});}}/>{action==='view'?'Ver':'Editar'}</label>)}</div></div>)}
      <p className="text-sm">Editar Finanzas permite consultar y registrar información financiera confidencial. Editar Pedidos permite revisar pagos y entregas. Este formulario no concede administración de usuarios ni modifica otros roles.</p><button className={button}>Guardar rol financiero</button>
    </fieldset></form><Link className="inline-flex min-h-11 items-center underline" to="/admin/usuarios">Asignar el rol en Usuarios y permisos</Link>
  </div>;
}
