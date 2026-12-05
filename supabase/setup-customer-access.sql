begin;

create table public.nova_public_channels (
  owner_id uuid not null references auth.users(id) on delete cascade,
  channel_id uuid not null,
  purpose text not null check (purpose in ('portal','intake')),
  client_id text not null default '' check (char_length(client_id) <= 128),
  token_hash bytea not null unique check (octet_length(token_hash) = 32),
  expires_at timestamptz not null check (expires_at <= now() + interval '91 days'),
  revoked_at timestamptz,
  check ((purpose='portal' and client_id<>'') or (purpose='intake' and client_id='')),
  primary key(owner_id,channel_id)
);

create table public.nova_service_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  entry_channel uuid not null,
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 35),
  address text not null check (char_length(address) between 3 and 230),
  request text not null check (char_length(request) between 5 and 700),
  source text not null check (char_length(source) <= 45),
  status text not null default 'Nueva' check (status in ('Nueva','Contactada','Agendada','Cerrada')),
  created_at timestamptz not null default now()
);
create index nova_service_requests_owner_date on public.nova_service_requests(owner_id,created_at desc);
create index nova_service_requests_channel_date on public.nova_service_requests(entry_channel,created_at desc);

alter table public.nova_public_channels enable row level security;
alter table public.nova_service_requests enable row level security;
revoke all on public.nova_public_channels,public.nova_service_requests from public,anon,authenticated;
grant select on public.nova_public_channels,public.nova_service_requests to authenticated;
grant insert(owner_id,channel_id,purpose,client_id,token_hash,expires_at) on public.nova_public_channels to authenticated;
grant update(revoked_at) on public.nova_public_channels to authenticated;
grant update(status) on public.nova_service_requests to authenticated;

create policy nova_channel_read on public.nova_public_channels
 for select to authenticated using ((select auth.uid())=owner_id);
create policy nova_channel_add on public.nova_public_channels
 for insert to authenticated with check ((select auth.uid())=owner_id and expires_at>now());
create policy nova_channel_revoke on public.nova_public_channels
 for update to authenticated using ((select auth.uid())=owner_id and revoked_at is null)
 with check ((select auth.uid())=owner_id and revoked_at is not null);
create policy nova_request_read on public.nova_service_requests
 for select to authenticated using ((select auth.uid())=owner_id);
create policy nova_request_status on public.nova_service_requests
 for update to authenticated using ((select auth.uid())=owner_id)
 with check ((select auth.uid())=owner_id);

create or replace function nova_private.workspace_money(p_value text)
returns numeric language sql immutable set search_path = ''
as $$ select case when p_value ~ '^-?[0-9]{1,12}(\.[0-9]{1,8})?$' then p_value::numeric else 0 end $$;

create or replace function nova_private.read_customer_channel(p_token text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare link public.nova_public_channels%rowtype; workspace public.nova_workspaces%rowtype; r jsonb; result jsonb;
begin
 if p_token is null or p_token !~ '^[a-f0-9]{64}$' then return null; end if;
 select * into link from public.nova_public_channels
  where token_hash=extensions.digest(p_token,'sha256') and revoked_at is null and expires_at>pg_catalog.now();
 if link.channel_id is null then return null; end if;
 select * into workspace from public.nova_workspaces where owner_id=link.owner_id;
 if workspace.owner_id is null then return null; end if;
 r:=workspace.snapshot->'records';
 result:=pg_catalog.jsonb_build_object('purpose',link.purpose,'business',workspace.snapshot#>>'{profile,businessName}');
 if link.purpose='intake' then return result; end if;
 if not ((r->'clients') ? link.client_id) then return null; end if;
 return result || pg_catalog.jsonb_build_object('updatedAt',workspace.updated_at,
  'bookingUrl',workspace.snapshot#>>'{profile,bookingUrl}',
  'paymentUrl',workspace.snapshot#>>'{profile,portalPaymentUrl}',
  'equipment',(select coalesce(jsonb_agg(a.card),'[]'::jsonb) from (
    select jsonb_build_object('location',v->>'location','model',v->>'model','brand',v->>'brand',
    'serial',v->>'serial','partsWarranty',v->>'partsWarranty','laborWarranty',v->>'laborWarranty','compressorWarranty',v->>'compressorWarranty') card
    from pg_catalog.jsonb_each(coalesce(r->'assets','{}')) j(k,v) where v->>'clientId'=link.client_id limit 100) a),
  'appointments',(select coalesce(jsonb_agg(a.card),'[]'::jsonb) from (
    select jsonb_build_object('title',v->>'title','date',v->>'date','time',v->>'time','status',v->>'status') card
    from pg_catalog.jsonb_each(coalesce(r->'services','{}')) j(k,v) where v->>'clientId'=link.client_id
    and coalesce(v->>'status','') not in ('Cancelado','Cancelada') order by v->>'date' desc limit 30) a),
  'reports',(select coalesce(jsonb_agg(a.card),'[]'::jsonb) from (
    select jsonb_build_object('type',v->>'type','date',v->>'date','unit',v#>>'{equipment,location}',
    'reportId',case when v->'portalVisible'='true'::jsonb then k end) card
    from pg_catalog.jsonb_each(coalesce(r->'fieldReports','{}')) j(k,v) where v->>'clientId'=link.client_id
    order by v->>'date' desc limit 30) a),
  'maintenance',(select coalesce(jsonb_agg(a.card),'[]'::jsonb) from (
    select jsonb_build_object('date',v->>'dueDate','unit',v->>'assetName')
    card from pg_catalog.jsonb_each(coalesce(r->'followups','{}')) j(k,v)
    where v->>'clientId'=link.client_id and coalesce(v->>'autoMaintenance','')='true'
    and coalesce(v->>'status','') not in ('Completado','Cancelado','Cancelada')
    order by v->>'dueDate' limit 30) a),
  'invoices',(select coalesce(jsonb_agg(a.card),'[]'::jsonb) from (
    select jsonb_build_object('number',v->>'number','date',v->>'date','due',v->>'dueDate','total',nova_private.workspace_money(v->>'total'),
    'title',v->>'serviceTitle','balance',case when v->>'status'='Pagada' then 0 else greatest(0,nova_private.workspace_money(v->>'total')-coalesce((
      select sum(nova_private.workspace_money(p->>'amount')) from pg_catalog.jsonb_each(coalesce(r->'payments','{}')) t(pk,p) where p->>'invoiceId'=k
    ),0)) end) card
    from pg_catalog.jsonb_each(coalesce(r->'invoices','{}')) j(k,v) where v->>'clientId'=link.client_id
    and coalesce(v->>'status','') not in ('Cancelada','Borrador') order by v->>'date' desc limit 50) a));
end;
$$;

create or replace function nova_private.submit_service_request(p_token text,p_name text,p_phone text,p_address text,p_message text,p_source text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare link public.nova_public_channels%rowtype;
begin
 if p_token is null or p_token !~ '^[a-f0-9]{64}$' then return false; end if;
 select * into link from public.nova_public_channels where token_hash=extensions.digest(p_token,'sha256') and purpose='intake'
  and revoked_at is null and expires_at>pg_catalog.now() for update;
 if link.channel_id is null then return false; end if;
 if (select count(*) from public.nova_service_requests where entry_channel=link.channel_id and created_at>pg_catalog.now()-interval '1 hour')>=40 then return false; end if;
 p_name:=pg_catalog.btrim(coalesce(p_name,''));p_phone:=pg_catalog.btrim(coalesce(p_phone,''));
 p_address:=pg_catalog.btrim(coalesce(p_address,''));p_message:=pg_catalog.btrim(coalesce(p_message,''));p_source:=pg_catalog.btrim(coalesce(p_source,''));
 if char_length(p_name) not between 2 and 100 or p_phone !~ '^[+()0-9 x.-]{7,35}$'
  or char_length(p_address) not between 3 and 230 or char_length(p_message) not between 5 and 700 or char_length(p_source)>45 then return false; end if;
 if exists(select 1 from public.nova_service_requests where owner_id=link.owner_id and phone=p_phone and request=p_message and created_at>pg_catalog.now()-interval '2 minutes') then return true; end if;
 insert into public.nova_service_requests(owner_id,entry_channel,name,phone,address,request,source)
 values(link.owner_id,link.channel_id,p_name,p_phone,p_address,p_message,p_source);
 return true;
end;
$$;

create or replace function public.nova_customer_channel(p_token text)
returns jsonb language sql security invoker set search_path = ''
as $$ select nova_private.read_customer_channel(p_token) $$;

create or replace function public.nova_service_request(p_token text,p_name text,p_phone text,p_address text,p_message text,p_source text)
returns boolean language sql security invoker set search_path = ''
as $$ select nova_private.submit_service_request(p_token,p_name,p_phone,p_address,p_message,p_source) $$;

revoke all on function nova_private.workspace_money(text),nova_private.read_customer_channel(text),public.nova_customer_channel(text),
 nova_private.submit_service_request(text,text,text,text,text,text),public.nova_service_request(text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function nova_private.read_customer_channel(text),public.nova_customer_channel(text),
 nova_private.submit_service_request(text,text,text,text,text,text),public.nova_service_request(text,text,text,text,text,text) to anon,authenticated;
commit;
