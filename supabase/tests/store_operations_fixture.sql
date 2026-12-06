-- Local fixture only; same role aggregation model as production, minimal tables.
alter table public.profiles add column role text default 'member';
alter table public.profiles add column roles text[] default '{}';
alter table public.profiles add column banned boolean default false;
alter table public.profiles add column custom_role_ids uuid[] default '{}';
alter table public.profiles add column permissions_override jsonb;
create table public.role_permissions(role text primary key,permissions jsonb not null);
create table public.access_roles(id uuid primary key default gen_random_uuid(),name text not null,slug text unique not null,description text,color text,permissions jsonb,is_active boolean,updated_at timestamptz default now());
alter table public.access_roles add constraint access_roles_slug_check check(slug ~ '^[a-z0-9]+(?:_[a-z0-9]+)*$');
alter table public.access_roles add constraint access_roles_name_check check(char_length(trim(name)) between 2 and 60);
insert into public.role_permissions values('editor','{}');
update profiles set role='admin' where staff;
insert into auth.users values('00000000-0000-0000-0000-000000000003',now());
insert into public.profiles(id,staff,role) values('00000000-0000-0000-0000-000000000003',false,'editor');
grant all on public.access_roles,public.role_permissions to service_role;
create or replace function private.profile_has_admin_permission(target_user uuid,module_key text,capability_key text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=target_user and p.banned is not true and
 case when p.staff then true
 when p.permissions_override is not null then coalesce((p.permissions_override->module_key->>capability_key)::boolean,false)
 else exists(select 1 from public.role_permissions r where r.role=p.role and coalesce((r.permissions->module_key->>capability_key)::boolean,false))
 or exists(select 1 from public.access_roles a where a.id=any(p.custom_role_ids) and a.is_active and coalesce((a.permissions->module_key->>capability_key)::boolean,false)) end)
$$;
