begin;
create or replace function nova_private.office_actor(p_owner uuid)
returns uuid language sql stable security definer set search_path=''
as $$
 select u.id from auth.users u join public.nova_team_members m on m.member_email=lower(u.email)
 where u.id=auth.uid() and u.email_confirmed_at is not null and m.owner_id=p_owner and m.role='office' and m.revoked_at is null
$$;

create or replace function nova_private.office_invoice_pricing(p_invoice jsonb,p_payments jsonb,p_id text)
returns boolean language sql immutable set search_path=''
as $$
 select coalesce(p_invoice->>'status','') not in ('Pagada','Parcial','Cancelada','Cancelado')
   and coalesce(p_invoice->>'quoteId','')='' and jsonb_typeof(p_invoice->'items')='array'
   and case when p_invoice->>'taxPercent' ~ '^[0-9]{1,3}(\.[0-9]{1,10})?$'
       then (p_invoice->>'taxPercent')::numeric between 0 and 100 else false end
   and not exists (select 1 from jsonb_each(coalesce(p_payments,'{}')) p where p.value->>'invoiceId'=p_id)
   and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_invoice->'items')='array' then p_invoice->'items' else '[]'::jsonb end) i
                   where not (i ?& array['description','qty','price','discount','taxable']))
$$;

create or replace function nova_private.office_list(p_owner uuid)
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare r jsonb;
begin
 if nova_private.office_actor(p_owner) is null then return null; end if;
 select snapshot->'records' into r from public.nova_workspaces where owner_id=p_owner;
 if r is null then return null; end if;
 return jsonb_build_object(
 'appointments',(select coalesce(jsonb_agg(x.row),'[]'::jsonb) from (
 select jsonb_build_object('id',k,'version',md5(v::text),'title',v->>'title','date',v->>'date','time',v->>'time',
 'duration',v->'duration','address',v->>'address','zone',v->>'zone','technician',v->>'technician','note',v->>'note',
 'client',coalesce(v->>'clientName',r#>>array['clients',v->>'clientId','name']),'status',v->>'status',
 'confirmationState',v->>'confirmationState') row
 from jsonb_each(coalesce(r->'services','{}')) t(k,v)
 where coalesce(v->>'status',v#>>'{fields,3}','') not in ('Cancelada','Cancelado','Completada','Completado','Facturado')
 order by v->>'date' desc limit 150) x),
 'invoices',(select coalesce(jsonb_agg(x.row),'[]'::jsonb) from (
 select jsonb_build_object('id',k,'version',md5(v::text),'number',v->>'number','date',v->>'date','due',v->>'dueDate',
 'notes',v->>'notes','total',v->'total','client',v->>'clientName','status',v->>'status',
 'items',(select coalesce(jsonb_agg(jsonb_build_object('description',i->>'description','qty',i->'qty','price',i->'price',
 'discount',i->'discount','taxable',i->'taxable')),'[]'::jsonb)
 from jsonb_array_elements(case when jsonb_typeof(v->'items')='array' then v->'items' else '[]'::jsonb end) i),
 'pricing',nova_private.office_invoice_pricing(v,r->'payments',k)) row
 from jsonb_each(coalesce(r->'invoices','{}')) t(k,v)
 where coalesce(v->>'status','') not in ('Cancelada','Cancelado')
 order by v->>'date' desc limit 150) x));
end;
$$;

create or replace function nova_private.backup_before_shared_edit(p_owner uuid,p_revision bigint,p_snapshot jsonb)
returns void language sql set search_path=''
as $$
 insert into public.nova_workspace_backups(owner_id,backup_day,revision,snapshot)
 values(p_owner,(now() at time zone 'America/Puerto_Rico')::date,p_revision,p_snapshot) on conflict do nothing
$$;

create or replace function nova_private.office_save(p_owner uuid,p_kind text,p_id text,p_version text,p_changes jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare actor uuid; w public.nova_workspaces%rowtype; r jsonb; old jsonb; edited jsonb; changes jsonb; log jsonb;
 picked_date date; picked_time time; mins integer; slots integer; assigned text; invite text; other jsonb;
 line jsonb; old_line jsonb; items jsonb:='[]'; idx integer:=0; qty numeric; unit_price numeric; discount numeric;
 line_gross numeric; line_net numeric; taxable_total numeric:=0; subtotal numeric:=0; discounts numeric:=0; tax numeric; total numeric;
 stamp timestamptz:=now(); note text;
begin
 -- Hold the membership lock until commit so a concurrent revocation and save serialize.
 actor:=nova_private.office_actor(p_owner);
 if actor is null then raise exception 'Tu cuenta no tiene permiso de oficina.' using errcode='42501'; end if;
 perform 1 from public.nova_team_members m join auth.users u on lower(u.email)=m.member_email
 where m.owner_id=p_owner and m.role='office' and m.revoked_at is null and u.id=actor for share of m;
 if not found then raise exception 'El acceso de oficina ya no está activo.' using errcode='42501'; end if;
 if p_kind not in ('services','invoices') or p_kind is null or coalesce(p_id,'') !~ '^[a-zA-Z0-9_-]{1,128}$'
   or coalesce(p_version,'') !~ '^[a-f0-9]{32}$' or jsonb_typeof(p_changes) is distinct from 'object'
   or octet_length(p_changes::text)>50000 then raise exception 'Revisa los datos de la edición.'; end if;
 select * into w from public.nova_workspaces where owner_id=p_owner for update;
 r:=w.snapshot->'records';
 old:=r#>array[p_kind,p_id];
 if old is null then raise exception 'El registro ya no existe.'; end if;
 if md5(old::text)<>p_version then raise exception 'Este registro cambió. Actualiza el portal antes de guardar.' using errcode='40001'; end if;
 if coalesce(p_changes->>'date','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Selecciona una fecha válida.'; end if;
 picked_date:=(p_changes->>'date')::date;
 if p_kind='services' then
  if coalesce(old->>'status',old#>>'{fields,3}','') in ('Completada','Completado','Cancelada','Cancelado','Facturado') then raise exception 'La cita ya está cerrada.'; end if;
  if coalesce(p_changes->>'time','') !~ '^([01]\d|2[0-3]):[0-5]\d$' or coalesce(p_changes->>'duration','') !~ '^\d{1,3}$'
   or char_length(btrim(coalesce(p_changes->>'title',''))) not between 1 and 160
   or char_length(coalesce(p_changes->>'note',''))>2000 or char_length(coalesce(p_changes->>'address',''))>250
   or char_length(coalesce(p_changes->>'zone',''))>80 or char_length(coalesce(p_changes->>'technician',''))>80 then raise exception 'Revisa los datos de la cita.'; end if;
  picked_time:=(p_changes->>'time')::time;
  slots:=(p_changes->>'duration')::integer;
  mins:=floor(extract(epoch from picked_time)/60);
  if slots not between 15 and 480 or mins+slots>1440 then raise exception 'La cita debe durar entre 15 y 480 minutos y terminar el mismo día.'; end if;
  assigned:=btrim(coalesce(p_changes->>'technician',''));
  if (old->>'date',old->>'time',old->>'duration',coalesce(old->>'technician','')) is distinct from (picked_date::text,to_char(picked_time,'HH24:MI'),slots::text,assigned) then
   for other in select value from jsonb_each(r->'services') t where key<>p_id and value->>'date'=picked_date::text
    and coalesce(value->>'status',value#>>'{fields,3}','') not in ('Cancelada','Cancelado','Completada','Completado','Facturado')
    and (assigned='' or btrim(coalesce(value->>'technician',''))='' or lower(btrim(value->>'technician'))=lower(assigned))
   loop
    if coalesce(other->>'time','') ~ '^([01]\d|2[0-3]):[0-5]\d$'
     and mins < extract(epoch from (other->>'time')::time)/60 + coalesce(nullif(nova_private.workspace_money(other->>'duration'),0),60)
     and mins+slots > extract(epoch from (other->>'time')::time)/60 then raise exception 'Hay otra cita en ese horario para el técnico.'; end if;
   end loop;
  end if;
  edited:=old||jsonb_build_object('title',btrim(p_changes->>'title'),'date',picked_date,'time',to_char(picked_time,'HH24:MI'),
   'duration',slots,'address',btrim(coalesce(p_changes->>'address','')),'technician',assigned,
   'zone',btrim(coalesce(p_changes->>'zone','')),'note',coalesce(p_changes->>'note',''));
  if (old->>'date',old->>'time',coalesce(old->>'title',''),coalesce(old->>'address',''))
     is distinct from (edited->>'date',edited->>'time',edited->>'title',edited->>'address') then
   invite:=old#>>'{confirmationInvite,id}';
   if invite ~ '^[a-fA-F0-9-]{36}$' then
    update public.nova_confirmation_invites i set revoked=true from public.nova_confirmation_owners o
     where i.id::text=invite and o.key_hash=i.owner_hash and o.owner_id=p_owner;
   end if;
   edited:=edited||jsonb_build_object('confirmationInvite',null,'confirmedAt',null,'confirmationState','not-sent');
  end if;
 else
  if coalesce(old->>'status','') in ('Cancelada','Cancelado') then raise exception 'La factura está cancelada.'; end if;
  if p_changes->>'date'<coalesce(old->>'date','') or char_length(coalesce(p_changes->>'notes',''))>300
   then raise exception 'Revisa la fecha de vencimiento y las notas.'; end if;
  edited:=old||jsonb_build_object('dueDate',picked_date,'notes',coalesce(p_changes->>'notes',''));
  if p_changes ? 'items' then
   if not coalesce(nova_private.office_invoice_pricing(old,r->'payments',p_id),false) then raise exception 'Esta factura permite editar el vencimiento y las notas. Sus importes están protegidos.'; end if;
   if jsonb_typeof(p_changes->'items') is distinct from 'array' then raise exception 'Revisa las partidas.'; end if;
   if jsonb_array_length(p_changes->'items')<>jsonb_array_length(old->'items') or jsonb_array_length(p_changes->'items') not between 1 and 100 then raise exception 'Revisa las partidas.'; end if;
   for line in select value from jsonb_array_elements(p_changes->'items') loop
    old_line:=old->'items'->idx; idx:=idx+1;
    if jsonb_typeof(line) is distinct from 'object'
     or char_length(btrim(coalesce(line->>'description',''))) not between 1 and 220
     or coalesce(line->>'qty','') !~ '^[0-9]{1,6}(\.[0-9]{1,3})?$'
     or coalesce(line->>'price','') !~ '^[0-9]{1,7}(\.[0-9]{1,2})?$'
     or coalesce(line->>'discount','') !~ '^[0-9]{1,7}(\.[0-9]{1,2})?$'
     then raise exception 'Revisa la descripción, cantidad, precio y descuento.'; end if;
    qty:=(line->>'qty')::numeric; unit_price:=(line->>'price')::numeric; discount:=(line->>'discount')::numeric;
    line_gross:=qty*unit_price;
    if qty<=0 then raise exception 'La cantidad debe ser positiva.'; end if;
    if old_line->'taxable'='false'::jsonb and nova_private.workspace_money(old_line->>'price')=0 then
     if unit_price<>0 then raise exception 'Una línea de descuento debe conservar precio cero.'; end if;
     line_net:=-discount;
    else
     if discount>line_gross then raise exception 'El descuento supera el importe de la partida.'; end if;
     line_net:=line_gross-discount;
    end if;
    subtotal:=subtotal+line_gross;discounts:=discounts+discount;
    if old_line->'taxable' is distinct from 'false'::jsonb then taxable_total:=taxable_total+line_net; end if;
    items:=items||jsonb_build_array(old_line||jsonb_build_object('description',btrim(line->>'description'),'qty',qty,'price',unit_price,
     'discount',discount,'total',line_net));
   end loop;
   subtotal:=round(subtotal,2);
   tax:=round(taxable_total*(old->>'taxPercent')::numeric/100,2);total:=subtotal-discounts+tax;
   if discounts>subtotal or total<0 or total>10000000 then raise exception 'El total de la factura está fuera de rango.'; end if;
   edited:=edited||jsonb_build_object('items',items,'subtotal',subtotal,'discount',discounts,'ivu',tax,'tax',tax,'total',total,
    'serviceTitle',items#>>'{0,description}');
  end if;
 end if;
 if edited=old then return jsonb_build_object('changed',false); end if;
 edited:=edited||jsonb_build_object('updatedAt',stamp);
 log:=jsonb_build_object('collection',p_kind,'recordId',p_id,'action','Edición desde oficina','account',actor,'at',stamp);
 changes:=jsonb_set(r,array[p_kind,p_id],edited);
 changes:=jsonb_set(changes,'{auditLog}',coalesce(r->'auditLog','{}'::jsonb)||jsonb_build_object(gen_random_uuid()::text,log));
 perform nova_private.backup_before_shared_edit(p_owner,w.revision,w.snapshot);
 update public.nova_workspaces set snapshot=jsonb_set(w.snapshot,'{records}',changes) where owner_id=p_owner;
 return jsonb_build_object('changed',true);
end;
$$;

create or replace function public.nova_office_list(p_owner uuid)
returns jsonb language sql security invoker set search_path='' as $$ select nova_private.office_list(p_owner) $$;
create or replace function public.nova_office_save(p_owner uuid,p_kind text,p_id text,p_version text,p_changes jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select nova_private.office_save(p_owner,p_kind,p_id,p_version,p_changes) $$;
revoke all on function nova_private.office_actor(uuid),nova_private.office_invoice_pricing(jsonb,jsonb,text),
 nova_private.backup_before_shared_edit(uuid,bigint,jsonb),nova_private.office_list(uuid),
 nova_private.office_save(uuid,text,text,text,jsonb),public.nova_office_list(uuid),
 public.nova_office_save(uuid,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function nova_private.office_list(uuid),nova_private.office_save(uuid,text,text,text,jsonb),
 public.nova_office_list(uuid),public.nova_office_save(uuid,text,text,text,jsonb) to authenticated;
commit;
