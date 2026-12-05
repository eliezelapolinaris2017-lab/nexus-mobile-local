begin;
create table nova_private.stripe_connections (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 endpoint_id uuid not null unique default gen_random_uuid(),
 secret_id uuid,
 payment_url text,
 live boolean not null default false,
 changed_at timestamptz not null default now()
);
create table nova_private.stripe_invoice_links (
 reference uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 invoice_id text not null,
 invoice_number text,
 expected_cents bigint not null check (expected_cents between 1 and 1000000000),
 live boolean not null,
 created_at timestamptz not null default now(),
 session_id text
);
create table nova_private.stripe_events (
 owner_id uuid not null references auth.users(id) on delete cascade,
 event_id text not null,
 event_type text not null,
 session_id text,
 intent_id text,
 invoice_id text,
 invoice_number text,
 amount_cents bigint,
 status text not null,
 live boolean not null,
 recorded_at timestamptz not null default now(),
 primary key(owner_id,event_id)
);
create unique index nova_stripe_applied_session on nova_private.stripe_events(owner_id,session_id) where status='Aplicado';
create index nova_stripe_events_intent on nova_private.stripe_events(owner_id,intent_id) where status='Aplicado';
create index nova_stripe_events_recent on nova_private.stripe_events(owner_id,recorded_at desc);
revoke all on nova_private.stripe_connections,nova_private.stripe_invoice_links,nova_private.stripe_events from public,anon,authenticated;

create or replace function nova_private.stripe_owner()
returns uuid language sql stable security definer set search_path=''
as $$
 select u.id from auth.users u join public.nova_workspaces w on w.owner_id=u.id
 where u.id=auth.uid() and u.email_confirmed_at is not null
$$;

create or replace function nova_private.stripe_setup(p_url text default null,p_signing_secret text default null)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare owner uuid:=nova_private.stripe_owner(); config nova_private.stripe_connections%rowtype;
begin
 if owner is null then raise exception 'Solo el propietario de Nova puede configurar Stripe.' using errcode='42501'; end if;
 insert into nova_private.stripe_connections(owner_id) values(owner) on conflict do nothing;
 select * into config from nova_private.stripe_connections where owner_id=owner for update;
 if p_url is not null or p_signing_secret is not null then
  if coalesce(p_url,'') !~ '^https://buy\.stripe\.com/[a-zA-Z0-9_]{8,160}$' or
     coalesce(p_signing_secret,'') !~ '^whsec_[a-zA-Z0-9_]{15,180}$' then
   raise exception 'Ingresa el Payment Link de Stripe y el secreto de firma de este webhook.';
  end if;
  if config.secret_id is null then
   config.secret_id:=vault.create_secret(p_signing_secret,'nova-stripe-'||config.endpoint_id::text);
  else
   perform vault.update_secret(config.secret_id,p_signing_secret);
  end if;
  update nova_private.stripe_connections set secret_id=config.secret_id, payment_url=p_url,
   live=(left(p_url,length('https://buy.stripe.com/test_'))<>'https://buy.stripe.com/test_'), changed_at=now()
   where owner_id=owner returning * into config;
 end if;
 return jsonb_build_object('endpoint',config.endpoint_id,'paymentUrl',config.payment_url,'live',config.live,'connected',config.secret_id is not null,
  'events',(select coalesce(jsonb_agg(j.event),'[]'::jsonb) from (
   select jsonb_build_object('invoice',e.invoice_number,'status',e.status,'cents',e.amount_cents,'at',e.recorded_at,'live',e.live) event
   from nova_private.stripe_events e where e.owner_id=owner order by e.recorded_at desc limit 30) j));
end;
$$;

create or replace function nova_private.stripe_invoice_link(p_invoice_id text,p_amount_cents bigint)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare owner uuid:=nova_private.stripe_owner(); r jsonb; inv jsonb; config nova_private.stripe_connections%rowtype;
 balance bigint; link_id uuid;
begin
 if owner is null then raise exception 'Solo el propietario puede preparar enlaces de cobro.' using errcode='42501'; end if;
 if p_amount_cents is null or p_amount_cents not between 1 and 1000000000 or coalesce(p_invoice_id,'') !~ '^[a-zA-Z0-9_-]{1,128}$'
 then raise exception 'Revisa la factura y el importe.'; end if;
 select * into config from nova_private.stripe_connections where owner_id=owner;
 if config.secret_id is null then raise exception 'Primero configura la conciliación de Stripe en Más.'; end if;
 select snapshot->'records' into r from public.nova_workspaces where owner_id=owner;
 inv:=r#>array['invoices',p_invoice_id];
 if inv is null or coalesce(inv->>'status','') in ('Cancelada','Cancelado','Borrador','Pagada')
 then raise exception 'La factura no tiene un saldo disponible.';end if;
 select round(100*(nova_private.workspace_money(inv->>'total')-coalesce(sum(nova_private.workspace_money(p->>'amount')),0)))
 into balance from jsonb_each(coalesce(r->'payments','{}')) j(k,p) where p->>'invoiceId'=p_invoice_id;
 if p_amount_cents>balance then raise exception 'El importe supera el balance actual de la factura.'; end if;
 insert into nova_private.stripe_invoice_links(owner_id,invoice_id,invoice_number,expected_cents,live)
 values(owner,p_invoice_id,inv->>'number',p_amount_cents,config.live) returning reference into link_id;
 return jsonb_build_object('url',config.payment_url||'?client_reference_id='||link_id::text,'live',config.live,'cents',p_amount_cents);
end;
$$;

create or replace function nova_private.stripe_event(p_endpoint uuid,p_raw text,p_signature text)
returns integer language plpgsql security definer set search_path=''
as $$
<<incoming>>
declare config nova_private.stripe_connections%rowtype; secret_value text; stamp text; signed_hash text;
 event jsonb; checkout jsonb; event_id text; event_type text; session_id text; intent_id text; live_mode boolean; outcome text;
 link nova_private.stripe_invoice_links%rowtype; w public.nova_workspaces%rowtype; r jsonb; inv jsonb; out_r jsonb;
 amount bigint; balance bigint; paid_at timestamptz; log jsonb;
begin
 if p_raw is null or octet_length(p_raw)>262144 or p_signature is null or length(p_signature)>4000 then return 400; end if;
 select * into config from nova_private.stripe_connections where endpoint_id=p_endpoint and secret_id is not null;
 if config.owner_id is null then return 400; end if;
 select decrypted_secret into secret_value from vault.decrypted_secrets where id=config.secret_id;
 select substring(btrim(x) from 3) into stamp from unnest(string_to_array(p_signature,',')) x where btrim(x) ~ '^t=[0-9]{1,12}$' limit 1;
 if stamp is null or secret_value is null or abs(extract(epoch from clock_timestamp())-stamp::numeric)>300 then return 400; end if;
 signed_hash:=encode(extensions.hmac(stamp||'.'||p_raw,secret_value,'sha256'),'hex');
 if not exists(select 1 from unnest(string_to_array(p_signature,',')) x where btrim(x) ~ '^v1=[a-f0-9]{64}$'
  and extensions.hmac(substring(btrim(x) from 4),secret_value,'sha256')=extensions.hmac(signed_hash,secret_value,'sha256')) then return 400; end if;
 begin event:=p_raw::jsonb; exception when invalid_text_representation then return 400; end;
 event_id:=event->>'id'; event_type:=event->>'type'; checkout:=event#>'{data,object}';
 if coalesce(event_id,'') !~ '^evt_[a-zA-Z0-9]{1,180}$' or jsonb_typeof(event->'livemode') is distinct from 'boolean'
  or coalesce(event->>'created','') !~ '^[0-9]{1,11}$' then return 400; end if;
 live_mode:=(event->>'livemode')::boolean;
 -- A test event can prove connectivity but cannot change an invoice.
 if live_mode is distinct from config.live then return 400; end if;
 if event_type='charge.refunded' then
  intent_id:=checkout->>'payment_intent';
  insert into nova_private.stripe_events(owner_id,event_id,event_type,intent_id,invoice_id,invoice_number,amount_cents,status,live)
  select config.owner_id,incoming.event_id,incoming.event_type,incoming.intent_id,e.invoice_id,e.invoice_number,
    case when checkout->>'amount_refunded' ~ '^[0-9]{1,12}$' then (checkout->>'amount_refunded')::bigint end,'Reembolso: revisar',live_mode
  from nova_private.stripe_events e where e.owner_id=config.owner_id and e.intent_id=incoming.intent_id and e.status='Aplicado' on conflict do nothing;
  return 200;
 end if;
 if event_type not in ('checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed') then return 200; end if;
 if checkout->>'mode' is distinct from 'payment' or coalesce(checkout->>'client_reference_id','') !~ '^[a-f0-9-]{36}$'
    or coalesce(checkout->>'id','') !~ '^cs_[a-zA-Z0-9_]{1,180}$' then return 200; end if;
 if event_type<>'checkout.session.async_payment_failed' and checkout->>'payment_status' is distinct from 'paid' then return 200; end if;
 select * into link from nova_private.stripe_invoice_links where reference::text=checkout->>'client_reference_id'
  and owner_id=config.owner_id and live=live_mode for update;
 if link.reference is null then return 200; end if;
 if exists(select 1 from nova_private.stripe_events e where e.owner_id=config.owner_id and e.event_id=incoming.event_id) then return 200; end if;
 session_id:=checkout->>'id'; intent_id:=checkout->>'payment_intent';
 if checkout->>'amount_total' ~ '^[0-9]{1,12}$' then amount:=(checkout->>'amount_total')::bigint; end if;
 if event_type='checkout.session.async_payment_failed' then outcome:='Pago fallido';
 elsif not live_mode then outcome:='Prueba recibida';
 elsif link.session_id=session_id then return 200;
 elsif link.session_id is not null then outcome:='Enlace usado: revisar';
 elsif amount is distinct from link.expected_cents or checkout->>'currency' is distinct from 'usd' then outcome:='Importe o moneda: revisar';
 else
  select * into w from public.nova_workspaces where owner_id=config.owner_id for update;
  r:=w.snapshot->'records'; inv:=r#>array['invoices',link.invoice_id];
  select round(100*(nova_private.workspace_money(inv->>'total')-coalesce(sum(nova_private.workspace_money(p->>'amount')),0)))
  into balance from jsonb_each(coalesce(r->'payments','{}')) j(k,p) where p->>'invoiceId'=link.invoice_id;
  if inv is null or coalesce(inv->>'number','')<>coalesce(link.invoice_number,'') or coalesce(inv->>'status','') in ('Cancelada','Cancelado','Borrador','Pagada')
     or amount>balance then outcome:='Factura o balance: revisar';
  elsif exists(select 1 from nova_private.stripe_events e where e.owner_id=config.owner_id and e.session_id=incoming.session_id and e.status='Aplicado') then return 200;
  else
   paid_at:=to_timestamp((event->>'created')::double precision);
   out_r:=jsonb_set(r,'{payments}',coalesce(r->'payments','{}')||jsonb_build_object(gen_random_uuid()::text,
    jsonb_build_object('invoiceId',link.invoice_id,'invoiceNumber',inv->>'number','date',(paid_at at time zone 'America/Puerto_Rico')::date,
     'method','Stripe','amount',amount::numeric/100,'createdAt',paid_at,'note','Pago confirmado por Stripe','stripeCheckout',session_id)));
   inv:=inv||jsonb_build_object('status',case when amount=balance then 'Pagada' else 'Parcial' end,'paymentMethod','Stripe','updatedAt',now());
   out_r:=jsonb_set(out_r,array['invoices',link.invoice_id],inv);
   log:=jsonb_build_object('collection','invoices','recordId',link.invoice_id,'action','Cobro confirmado por Stripe','account','','at',now());
   out_r:=jsonb_set(out_r,'{auditLog}',coalesce(r->'auditLog','{}')||jsonb_build_object(gen_random_uuid()::text,log));
   perform nova_private.backup_before_shared_edit(config.owner_id,w.revision,w.snapshot);
   update public.nova_workspaces set snapshot=jsonb_set(w.snapshot,'{records}',out_r) where owner_id=config.owner_id;
   update nova_private.stripe_invoice_links set session_id=incoming.session_id where reference=link.reference;
   outcome:='Aplicado';
  end if;
 end if;
 insert into nova_private.stripe_events(owner_id,event_id,event_type,session_id,intent_id,invoice_id,invoice_number,amount_cents,status,live)
  values(config.owner_id,event_id,event_type,session_id,intent_id,link.invoice_id,link.invoice_number,amount,outcome,live_mode) on conflict do nothing;
 return 200;
end;
$$;

create or replace function public.nova_stripe_setup(p_url text default null,p_signing_secret text default null)
returns jsonb language sql security invoker set search_path='' as $$ select nova_private.stripe_setup(p_url,p_signing_secret) $$;
create or replace function public.nova_stripe_invoice_link(p_invoice_id text,p_amount_cents bigint)
returns jsonb language sql security invoker set search_path='' as $$ select nova_private.stripe_invoice_link(p_invoice_id,p_amount_cents) $$;
create or replace function public.nova_stripe_event(p_endpoint uuid,p_raw text,p_signature text)
returns integer language sql security invoker set search_path='' as $$ select nova_private.stripe_event(p_endpoint,p_raw,p_signature) $$;
revoke all on function nova_private.stripe_owner(),nova_private.stripe_setup(text,text),nova_private.stripe_invoice_link(text,bigint),
 nova_private.stripe_event(uuid,text,text),public.nova_stripe_setup(text,text),public.nova_stripe_invoice_link(text,bigint),
 public.nova_stripe_event(uuid,text,text) from public,anon,authenticated;
grant execute on function nova_private.stripe_setup(text,text),nova_private.stripe_invoice_link(text,bigint),
 public.nova_stripe_setup(text,text),public.nova_stripe_invoice_link(text,bigint) to authenticated;
grant usage on schema nova_private to service_role;
grant execute on function nova_private.stripe_event(uuid,text,text),public.nova_stripe_event(uuid,text,text) to service_role;
commit;
