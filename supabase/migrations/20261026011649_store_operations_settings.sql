-- User-confirmed operation, 23 October 2026. Does not enable sales or certify a physical count.
begin;
insert into public.access_roles(name,slug,description,color,permissions,is_active)
values('Encargado de finanzas','encargado_finanzas','Revisa pagos y gestiona pedidos de tienda. Permisos personalizables.','#2563eb',
 '{"dashboard":{"view":true,"edit":false},"finances":{"view":true,"edit":true},"orders":{"view":true,"edit":true},"products":{"view":true,"edit":false},"store_settings":{"view":true,"edit":false}}',true)
on conflict(slug) do nothing;

create table private.store_operation_settings (
 id boolean primary key default true check(id),
 config jsonb not null check(jsonb_typeof(config)='object'),
 revision bigint not null default 1,
 updated_by uuid,updated_at timestamptz not null default now()
);
insert into private.store_operation_settings(id,config) values(true,
 '{"pickup_name":"Iglesia Jerusalén","pickup_days":[0,1,2,3,4,5,6],"pickup_start":"10:00","pickup_end":"17:00","pickup_notes":"","timezone":"America/Guayaquil"}');
create table private.store_operation_events (
 id bigint generated always as identity primary key,actor_id uuid not null,
 action text not null,before_value jsonb,after_value jsonb,created_at timestamptz not null default now()
);
alter table private.store_operation_settings enable row level security;
alter table private.store_operation_events enable row level security;
revoke all on private.store_operation_settings,private.store_operation_events from public,anon,authenticated;
revoke all on sequence private.store_operation_events_id_seq from public,anon,authenticated;
grant all on private.store_operation_settings,private.store_operation_events to service_role;
grant usage,select on sequence private.store_operation_events_id_seq to service_role;

create view public.store_pickup_options with (security_barrier=true) as
 select config->>'pickup_name' pickup_name,config->'pickup_days' pickup_days,
 config->>'pickup_start' pickup_start,config->>'pickup_end' pickup_end,
 config->>'pickup_notes' pickup_notes,config->>'timezone' timezone
 from private.store_operation_settings where id;
revoke all on public.store_pickup_options from public,anon,authenticated;
grant select on public.store_pickup_options to anon,authenticated;

-- Narrow manager check. An editor can configure this role, not arbitrary privileged roles or users.
create function private.store_operation_manager(p_actor uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=p_actor and p.banned is not true
 and (p.role::text in ('admin','superadmin','editor') or coalesce(p.roles::text[],'{}') && array['admin','superadmin','editor'])
 and private.profile_has_admin_permission(p_actor,'store_settings','edit'))
$$;
create function public.store_operation_api(p_action text,p_actor uuid,p_payload jsonb) returns jsonb
 language plpgsql set search_path='' as $$
declare setting private.store_operation_settings; role_row public.access_roles; cfg jsonb; perms jsonb; pair record;
begin
 if not private.profile_has_admin_permission(p_actor,'store_settings','view') then raise exception 'Sin permiso para consultar la operación de tienda'; end if;
 select * into setting from private.store_operation_settings where id for update;
 select * into role_row from public.access_roles where slug='encargado_finanzas' for update;
 if p_action='operation_methods_save' then
  if not private.store_operation_manager(p_actor) then raise exception 'Solo admin y editor general pueden configurar pagos y entregas'; end if;
  perform 1 from public.church_settings where id=1 for update;
  if not exists(select 1 from public.church_settings s where s.id=1 and s.payment_methods=p_payload->'previous_payments' and s.shipping_methods=p_payload->'previous_shipping') then raise exception 'Pagos y entregas cambiaron. Actualiza antes de guardar'; end if;
  if jsonb_typeof(p_payload->'payment_methods') is distinct from 'array' or jsonb_typeof(p_payload->'shipping_methods') is distinct from 'array' then raise exception 'Revisa los medios de pago y entrega'; end if;
  if jsonb_array_length(p_payload->'payment_methods')>20 or jsonb_array_length(p_payload->'shipping_methods')>20 then raise exception 'Máximo 20 métodos por grupo'; end if;
  for cfg in select value from jsonb_array_elements(p_payload->'payment_methods') loop
   if length(trim(coalesce(cfg->>'id','')))=0 or length(coalesce(cfg->>'id',''))>80 or length(trim(coalesce(cfg->>'name','')))=0 or length(cfg->>'name')>160
    or jsonb_typeof(cfg->'active') is distinct from 'boolean' or jsonb_typeof(cfg->'fee_percent') is distinct from 'number'
    or (cfg->>'fee_percent')::numeric not between 0 and 100 then raise exception 'Método de pago inválido'; end if;
  end loop;
  for cfg in select value from jsonb_array_elements(p_payload->'shipping_methods') loop
   if length(trim(coalesce(cfg->>'id','')))=0 or length(coalesce(cfg->>'id',''))>80 or length(trim(coalesce(cfg->>'name','')))=0 or length(cfg->>'name')>160
    or jsonb_typeof(cfg->'active') is distinct from 'boolean' or jsonb_typeof(cfg->'base_cost') is distinct from 'number'
    or (cfg->>'base_cost')::numeric not between 0 and 10000 then raise exception 'Método de entrega inválido'; end if;
  end loop;
  if (select count(distinct value->>'id') from jsonb_array_elements(p_payload->'payment_methods'))<>jsonb_array_length(p_payload->'payment_methods')
   or (select count(distinct value->>'id') from jsonb_array_elements(p_payload->'shipping_methods'))<>jsonb_array_length(p_payload->'shipping_methods') then raise exception 'Los identificadores deben ser únicos'; end if;
  insert into private.store_operation_events(actor_id,action,before_value,after_value) values(p_actor,p_action,
   jsonb_build_object('payment_methods',p_payload->'previous_payments','shipping_methods',p_payload->'previous_shipping'),jsonb_build_object('payment_methods',p_payload->'payment_methods','shipping_methods',p_payload->'shipping_methods'));
  update public.church_settings set payment_methods=p_payload->'payment_methods',shipping_methods=p_payload->'shipping_methods' where id=1;
 elsif p_action='operation_save' then
  if not private.store_operation_manager(p_actor) then raise exception 'Solo admin y editor general pueden configurar la operación'; end if;
  if (p_payload->>'revision')::bigint is distinct from setting.revision then raise exception 'La configuración cambió. Actualiza antes de guardar'; end if;
  cfg:=p_payload->'config';
  if jsonb_typeof(cfg) is distinct from 'object' or length(trim(coalesce(cfg->>'pickup_name','')))=0 or length(cfg->>'pickup_name')>160
   or coalesce(cfg->>'pickup_start','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   or coalesce(cfg->>'pickup_end','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   or cfg->>'pickup_start'>=cfg->>'pickup_end' or length(coalesce(cfg->>'pickup_notes',''))>1000
   or jsonb_typeof(cfg->'pickup_days') is distinct from 'array' then raise exception 'Revisa el lugar, días y horario de retiro'; end if;
  if jsonb_array_length(cfg->'pickup_days') not between 1 and 7 or exists(select 1 from jsonb_array_elements(cfg->'pickup_days') d where d::text !~ '^[0-6]$')
   or (select count(distinct d) from jsonb_array_elements(cfg->'pickup_days') d)<>jsonb_array_length(cfg->'pickup_days') then raise exception 'Selecciona días distintos de retiro'; end if;
  cfg:=jsonb_build_object('pickup_name',trim(cfg->>'pickup_name'),'pickup_days',cfg->'pickup_days','pickup_start',cfg->>'pickup_start',
   'pickup_end',cfg->>'pickup_end','pickup_notes',coalesce(cfg->>'pickup_notes',''),'timezone','America/Guayaquil');
  insert into private.store_operation_events(actor_id,action,before_value,after_value) values(p_actor,p_action,setting.config,cfg);
  update private.store_operation_settings set config=cfg,revision=revision+1,updated_by=p_actor,updated_at=now() where id returning * into setting;
 elsif p_action='operation_role_save' then
  if not private.store_operation_manager(p_actor) then raise exception 'Solo admin y editor general pueden configurar el rol'; end if;
  if p_payload->>'updated_at' is distinct from role_row.updated_at::text then raise exception 'El rol cambió. Actualiza antes de guardar'; end if;
  if length(trim(coalesce(p_payload->>'name','')))<2 or length(p_payload->>'name')>60 or length(coalesce(p_payload->>'description',''))>1000
   or coalesce(p_payload->>'color','') !~ '^#[0-9a-fA-F]{6}$' or jsonb_typeof(p_payload->'is_active') is distinct from 'boolean'
   or jsonb_typeof(p_payload->'permissions') is distinct from 'object' then raise exception 'Revisa los datos y permisos del rol'; end if;
  perms:='{"dashboard":{"view":true,"edit":false}}';
  for pair in select key,value from jsonb_each(p_payload->'permissions') loop
   if pair.key not in ('finances','orders','products','store_settings') or jsonb_typeof(pair.value->'view') is distinct from 'boolean'
    or jsonb_typeof(pair.value->'edit') is distinct from 'boolean' then raise exception 'Permiso no permitido para este rol financiero'; end if;
   perms:=perms||jsonb_build_object(pair.key,jsonb_build_object('view',(pair.value->>'view')::boolean or (pair.value->>'edit')::boolean,'edit',(pair.value->>'edit')::boolean));
  end loop;
  insert into private.store_operation_events(actor_id,action,before_value,after_value) values(p_actor,p_action,to_jsonb(role_row),p_payload);
  update public.access_roles set name=trim(p_payload->>'name'),description=coalesce(p_payload->>'description',''),color=p_payload->>'color',
   is_active=(p_payload->>'is_active')::boolean,permissions=perms,updated_at=now() where id=role_row.id returning * into role_row;
 elsif p_action<>'operation_read' then raise exception 'Operación de configuración no disponible'; end if;
 return jsonb_build_object('config',setting.config,'revision',setting.revision,'can_manage',private.store_operation_manager(p_actor),
 'role',jsonb_build_object('name',role_row.name,'description',role_row.description,'color',role_row.color,'permissions',role_row.permissions,'is_active',role_row.is_active,'updated_at',role_row.updated_at::text));
end $$;
revoke all on function public.store_operation_api(text,uuid,jsonb),private.store_operation_manager(uuid) from public,anon,authenticated;
grant execute on function public.store_operation_api(text,uuid,jsonb),private.store_operation_manager(uuid) to service_role;

-- Explicit permissions use the shared resolver; editor's finance ledger stays private unless separately assigned.
update public.role_permissions set permissions=permissions||'{"store_settings":{"view":true,"edit":true},"orders":{"view":true,"edit":true}}'::jsonb where role::text='editor';

-- Preserve the actual configured pickup information in every newly created order.
do $$ declare definition text; old_fragment text:='''Retiro coordinado en Iglesia Jerusalén'''; begin
 definition:=pg_get_functiondef('private.store_api(text,uuid,text,jsonb)'::regprocedure);
 if strpos(definition,old_fragment)=0 then raise exception 'Contrato de retiro distinto: revisar antes de migrar'; end if;
 definition:=replace(definition,old_fragment,$fragment$(select (config->>'pickup_name')||' · Días: '||(select string_agg((array['domingo','lunes','martes','miércoles','jueves','viernes','sábado'])[(d::text)::int+1],', ' order by (d::text)::int) from jsonb_array_elements(config->'pickup_days') d)||' · '||(config->>'pickup_start')||'–'||(config->>'pickup_end')||' (Ecuador). '||coalesce(config->>'pickup_notes','') from private.store_operation_settings where id)$fragment$);
 execute definition;
end $$;
commit;
