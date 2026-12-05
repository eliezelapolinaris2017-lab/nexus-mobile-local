begin;

create table public.nova_team_members (
 owner_id uuid not null references auth.users(id) on delete cascade,
 member_email text not null check (char_length(member_email) between 5 and 254 and member_email=lower(btrim(member_email))),
 role text not null check (role in ('technician','office','accountant')),
 assignment_label text not null default '' check (char_length(assignment_label)<=80),
 created_at timestamptz not null default now(),
 revoked_at timestamptz,
 check (role<>'technician' or assignment_label<>''),
 primary key(owner_id,member_email)
);
create index nova_team_members_email on public.nova_team_members(member_email) where revoked_at is null;
alter table public.nova_team_members enable row level security;
revoke all on public.nova_team_members from public,anon,authenticated;
grant select on public.nova_team_members to authenticated;
grant insert(owner_id,member_email,role,assignment_label),update(role,assignment_label,revoked_at) on public.nova_team_members to authenticated;
create policy nova_team_owner_read on public.nova_team_members
 for select to authenticated using ((select auth.uid())=owner_id);
create policy nova_team_owner_insert on public.nova_team_members
 for insert to authenticated with check ((select auth.uid())=owner_id);
create policy nova_team_owner_update on public.nova_team_members
 for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);

create or replace function nova_private.read_team(p_owner uuid default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare membership public.nova_team_members%rowtype; v_member_email text; profile jsonb; r jsonb;
begin
 select lower(u.email) into v_member_email from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null;
 if v_member_email is null then return null; end if;
 if p_owner is null then
  return (select coalesce(jsonb_agg(jsonb_build_object('owner',m.owner_id,'role',m.role,'name',w.snapshot#>>'{profile,businessName}')),'[]'::jsonb)
    from public.nova_team_members m join public.nova_workspaces w on w.owner_id=m.owner_id
    where m.member_email=v_member_email and m.revoked_at is null);
 end if;
 select * into membership from public.nova_team_members m
  where m.owner_id=p_owner and m.member_email=v_member_email and m.revoked_at is null;
 if membership.owner_id is null then return null; end if;
 select snapshot->'profile',snapshot->'records' into profile,r from public.nova_workspaces where owner_id=p_owner;
 if r is null then return null; end if;

 if membership.role='accountant' then
  return jsonb_build_object('role','accountant','business',profile->>'businessName',
   'invoices',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('number',v->>'number','date',v->>'date','total',v->'total','tax',coalesce(v->'ivu',v->'tax'),'status',v->>'status','cost',
      coalesce((select sum(nova_private.workspace_money(e->>'amount')) from jsonb_each(coalesce(r->'expenses','{}')) t(ek,e)
       where e->>'invoiceId'=k and coalesce(e->>'status','')<>'Anulado'),0)
      + coalesce((select sum(nova_private.workspace_money(p->>'total')) from jsonb_each(coalesce(r->'purchases','{}')) t(pk,p)
       where p->>'invoiceId'=k and coalesce(p->>'productId','')=''),0)
      + coalesce((select sum(nova_private.workspace_money(u->>'cost')-nova_private.workspace_money(u->>'returnedCost'))
       from jsonb_each(coalesce(r->'stockUsage','{}')) t(uk,u) where u->>'invoiceId'=k),0)) row
     from jsonb_each(coalesce(r->'invoices','{}')) j(k,v) where coalesce(v->>'status','') not in ('Borrador','Cancelada')
     order by v->>'date' desc) a),
   'payments',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('invoice',v->>'invoiceNumber','date',v->>'date','amount',v->'amount','method',v->>'method') row
     from jsonb_each(coalesce(r->'payments','{}')) j(k,v) order by v->>'date' desc) a),
   'purchases',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('date',v->>'date','total',v->'total','supplier',r#>>array['suppliers',v->>'supplierId','name'],
      'number',r#>>array['purchaseOrders',v->>'purchaseOrderId','number'],'hasOriginal',v ? 'original' and v->'original'<>'null'::jsonb,'id',k) row
     from jsonb_each(coalesce(r->'purchases','{}')) j(k,v) order by v->>'date' desc) a),
   'expenses',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('date',v->>'date','amount',v->'amount','category',v->>'category') row
     from jsonb_each(coalesce(r->'expenses','{}')) j(k,v)
     where coalesce(v->>'status','')<>'Anulado' order by v->>'date' desc) a),
   'supplierPayments',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('date',v->>'date','amount',v->'amount','method',v->>'method','supplier',
      r#>>array['suppliers',r#>>array['purchases',v->>'purchaseId','supplierId'],'name']) row
     from jsonb_each(coalesce(r->'purchasePayments','{}')) j(k,v) order by v->>'date' desc) a),
   'contracts',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('start',v->>'start','end',v->>'end','visits',v->'visits') row
     from jsonb_each(coalesce(r->'contracts','{}')) j(k,v) where v->>'type'='maintenance' order by v->>'end' desc) a));
 end if;

 return jsonb_build_object('role',membership.role,'business',profile->>'businessName',
   'appointments',(select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('title',v->>'title','date',v->>'date','time',v->>'time','duration',v->'duration',
      'status',v->>'status','zone',v->>'zone','technician',v->>'technician','client',v->>'clientName',
      'address',coalesce(nullif(v->>'address',''),r#>>array['clients',v->>'clientId','address']),
      'phone',r#>>array['clients',v->>'clientId','phone']) row
     from jsonb_each(coalesce(r->'services','{}')) j(k,v)
     where coalesce(v->>'status','') not in ('Cancelada','Cancelado')
       and (membership.role='office' or lower(btrim(v->>'technician'))=lower(membership.assignment_label))
     order by v->>'date' desc limit 150) a),
   'officeInvoices',case when membership.role='office' then (select coalesce(jsonb_agg(a.row),'[]'::jsonb) from (
     select jsonb_build_object('number',v->>'number','date',v->>'date','total',v->'total','status',v->>'status','client',v->>'clientName') row
     from jsonb_each(coalesce(r->'invoices','{}')) j(k,v) order by v->>'date' desc limit 150) a) else '[]'::jsonb end);
end;
$$;

create or replace function nova_private.team_purchase_file(p_owner uuid,p_purchase text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
 if p_purchase !~ '^[a-fA-F0-9-]{36}$' or not exists (
   select 1 from public.nova_team_members m join auth.users u on lower(u.email)=m.member_email
   where u.id=auth.uid() and u.email_confirmed_at is not null and m.role='accountant' and m.owner_id=p_owner and m.revoked_at is null
 ) then return null; end if;
 select snapshot#>array['records','purchases',p_purchase,'original'] into result from public.nova_workspaces where owner_id=p_owner;
 return result;
end;
$$;

create or replace function public.nova_team_read(p_owner uuid default null)
returns jsonb language sql security invoker set search_path = ''
as $$ select nova_private.read_team(p_owner) $$;
create or replace function public.nova_team_purchase_file(p_owner uuid,p_purchase text)
returns jsonb language sql security invoker set search_path = ''
as $$ select nova_private.team_purchase_file(p_owner,p_purchase) $$;
revoke all on function nova_private.read_team(uuid),nova_private.team_purchase_file(uuid,text),
 public.nova_team_read(uuid),public.nova_team_purchase_file(uuid,text) from public,anon,authenticated;
grant execute on function nova_private.read_team(uuid),nova_private.team_purchase_file(uuid,text),
 public.nova_team_read(uuid),public.nova_team_purchase_file(uuid,text) to authenticated;
commit;
