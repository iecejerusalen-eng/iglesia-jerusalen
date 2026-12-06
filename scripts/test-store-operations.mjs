import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const admin='00000000-0000-0000-0000-000000000001',member='00000000-0000-0000-0000-000000000002',editor='00000000-0000-0000-0000-000000000003';
let passed=0;
try{
 for(const path of ['supabase/tests/store_checkout_fixture.sql','supabase/migrations/20261022001552_secure_store_checkout_v2.sql','supabase/tests/store_operations_fixture.sql','supabase/migrations/20261026011649_store_operations_settings.sql']) await db.exec(await readFile(path,'utf8'));
 const sql=async(q,args=[])=>(await db.query(q,args)).rows;
 const rpc=async(action,actor=admin,payload={})=>{await db.exec('savepoint req');try{const result=(await sql('select public.store_operation_api($1,$2::uuid,$3::jsonb) result',[action,actor,JSON.stringify(payload)]))[0].result;await db.exec('release savepoint req');return result;}catch(e){await db.exec('rollback to savepoint req;release savepoint req');throw e;}};
 const test=async(name,fn)=>{await db.exec('begin');try{await fn();passed++;console.log('PASS '+name);}finally{await db.exec('rollback');}};
 await test('rol creado sin asignaciones ni cambios de cantidades o apertura de ventas',async()=>{
  const state=await rpc('operation_read');assert.equal(state.role.name,'Encargado de finanzas');assert.deepEqual(state.config.pickup_days,[0,1,2,3,4,5,6]);assert.equal(state.config.pickup_start,'10:00');assert.equal(state.config.pickup_end,'17:00');
  assert.equal((await sql('select enabled from private.store_checkout_settings'))[0].enabled,false);assert.equal((await sql('select stock from products where id=$1',['10000000-0000-0000-0000-000000000001']))[0].stock,3);
  assert.equal((await sql('select count(*)::int n from profiles where cardinality(custom_role_ids)>0'))[0].n,0);
 });
 await test('editor configura retiro sin adquirir acceso financiero',async()=>{
  const state=await rpc('operation_read',editor);assert.equal(state.can_manage,true);
  const next=await rpc('operation_save',editor,{revision:state.revision,config:{...state.config,pickup_name:'Puerta principal',pickup_days:[1,3],pickup_start:'11:00'}});assert.equal(next.config.pickup_name,'Puerta principal');
  assert.equal((await sql("select private.profile_has_admin_permission($1,'finances','edit') allowed",[editor]))[0].allowed,false);
  await assert.rejects(rpc('operation_save',editor,{revision:state.revision,config:state.config}),/cambió/);
 });
 await test('invitado/miembro y encargado no editan la política del rol',async()=>{
  await assert.rejects(rpc('operation_read',null),/Sin permiso/);await assert.rejects(rpc('operation_read',member),/Sin permiso/);
  await sql("update profiles set custom_role_ids=array[(select id from access_roles where slug='encargado_finanzas')] where id=$1",[member]);
  const state=await rpc('operation_read',member);assert.equal(state.can_manage,false);
  await assert.rejects(rpc('operation_save',member,{revision:state.revision,config:state.config}),/Solo admin/);
 });
 await test('rol financiero editable acotado y sin escalamiento a usuarios/admin',async()=>{
  const state=await rpc('operation_read',editor);const {dashboard,...perms}=state.role.permissions;assert.ok(dashboard);
  const next=await rpc('operation_role_save',editor,{...state.role,name:'Finanzas de tienda',permissions:perms});assert.equal(next.role.name,'Finanzas de tienda');
  await assert.rejects(rpc('operation_role_save',editor,{...next.role,permissions:{users:{view:true,edit:true}}}),/no permitido/);
 });
 await test('horario inválido, días duplicados y permisos mal tipados se rechazan sin escribir',async()=>{
  const state=await rpc('operation_read');
  for(const patch of [{pickup_end:'09:00'},{pickup_days:[]},{pickup_days:[1,1]},{pickup_days:[7]},{pickup_start:'99:00'}])await assert.rejects(rpc('operation_save',admin,{revision:state.revision,config:{...state.config,...patch}}));
  await assert.rejects(rpc('operation_role_save',admin,{...state.role,permissions:{orders:{view:'true',edit:true}}}));assert.equal((await sql('select count(*)::int n from private.store_operation_events'))[0].n,0);
 });
 await test('retiro público no revela permisos ni nombres de personal; RPC cerrado',async()=>{
  await db.exec('set local role anon');const rows=await sql('select * from public.store_pickup_options');assert.equal(rows[0].pickup_name,'Iglesia Jerusalén');assert.equal(rows[0].permissions,undefined);await db.exec('reset role');
  assert.equal((await sql("select has_function_privilege('authenticated','public.store_operation_api(text,uuid,jsonb)','execute') allowed"))[0].allowed,false);
 });
 await test('rol desactivado y override restrictivo revocan capacidades efectivas',async()=>{
  await sql("update profiles set custom_role_ids=array[(select id from access_roles where slug='encargado_finanzas')] where id=$1",[member]);
  assert.equal((await sql("select private.profile_has_admin_permission($1,'orders','edit') allowed",[member]))[0].allowed,true);
  await db.exec("update access_roles set is_active=false where slug='encargado_finanzas'");await assert.rejects(rpc('operation_read',member),/Sin permiso/);
  await sql("update profiles set permissions_override='{}' where id=$1",[editor]);await assert.rejects(rpc('operation_read',editor),/Sin permiso/);
 });
 await test('servidor real guarda y audita; pedido conserva horario aunque se edite después',async()=>{
  await db.exec('set local role service_role');const state=await rpc('operation_read');await rpc('operation_save',admin,{revision:state.revision,config:{...state.config,pickup_notes:'Entrada lateral'}});await db.exec('reset role');
  await db.exec('update private.store_checkout_settings set enabled=true');
  const order=(await sql("select public.store_api('create',null,$1,$2::jsonb) result",['a'.repeat(64),JSON.stringify({request_id:crypto.randomUUID(),name:'QA',email:'qa@example.invalid',phone:'0990000000',delivery:'pickup',expected_total:11.5,items:[{product_id:'10000000-0000-0000-0000-000000000001',quantity:1}]})]))[0].result;
  assert.match(order.shipping_status_notes,/10:00–17:00/);assert.match(order.shipping_status_notes,/Entrada lateral/);
  const current=await rpc('operation_read');await rpc('operation_save',admin,{revision:current.revision,config:{...current.config,pickup_start:'12:00'}});
  assert.equal((await sql('select shipping_status_notes from orders where id=$1',[order.id]))[0].shipping_status_notes,order.shipping_status_notes);
 });
 await test('editor guarda solo métodos comerciales, detecta conflictos y no abre ventas',async()=>{
  const before=(await sql('select payment_methods,shipping_methods from church_settings where id=1'))[0];
  const payload={previous_payments:before.payment_methods,previous_shipping:before.shipping_methods,payment_methods:[{id:'transfer',name:'Transferencia',active:true,fee_percent:2}],shipping_methods:[{id:'pickup',name:'Retiro',active:true,base_cost:0}]};
  await rpc('operation_methods_save',editor,payload);await assert.rejects(rpc('operation_methods_save',editor,payload),/cambiaron/);
  const current=(await sql('select * from church_settings where id=1'))[0];assert.equal(current.bank_account,'no-real-account');assert.equal(current.payment_methods[0].fee_percent,2);
  assert.equal((await sql('select enabled from private.store_checkout_settings'))[0].enabled,false);
 });
 console.log(`Store operation checks: ${passed} passed. Synthetic data only; no live role or stock changed.`);
}finally{await db.close();}
