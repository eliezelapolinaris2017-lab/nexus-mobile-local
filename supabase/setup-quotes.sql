begin;

create schema if not exists nova_private;
revoke all on schema nova_private from public;
grant usage on schema nova_private to anon, authenticated;

create table if not exists public.nova_quote_shares (
  owner_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid not null,
  token_hash bytea not null unique check (octet_length(token_hash) = 32),
  document jsonb not null check (jsonb_typeof(document) = 'object' and octet_length(document::text) <= 24000),
  expires_at timestamptz not null check (expires_at <= now() + interval '45 days'),
  approved_at timestamptz,
  approved_by text check (char_length(approved_by) between 2 and 100),
  revoked_at timestamptz,
  primary key (owner_id, quote_id)
);

alter table public.nova_quote_shares enable row level security;
revoke all on public.nova_quote_shares from public, anon, authenticated;
grant select on public.nova_quote_shares to authenticated;
grant insert(owner_id,quote_id,token_hash,document,expires_at) on public.nova_quote_shares to authenticated;
grant update(revoked_at) on public.nova_quote_shares to authenticated;

create policy nova_quote_owner_read on public.nova_quote_shares
 for select to authenticated using ((select auth.uid()) = owner_id);
create policy nova_quote_owner_insert on public.nova_quote_shares
 for insert to authenticated with check ((select auth.uid()) = owner_id and expires_at > now());
create policy nova_quote_owner_revoke on public.nova_quote_shares
 for update to authenticated using ((select auth.uid()) = owner_id and revoked_at is null and approved_at is null)
 with check ((select auth.uid()) = owner_id and revoked_at is not null);

create or replace function nova_private.quote_link(p_token text, p_name text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result public.nova_quote_shares%rowtype;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' then return null; end if;
  if p_name is not null then
    p_name := pg_catalog.btrim(p_name);
    if pg_catalog.char_length(p_name) not between 2 and 100 then return null; end if;
    update public.nova_quote_shares
    set approved_by = p_name, approved_at = pg_catalog.now()
    where token_hash = extensions.digest(p_token, 'sha256')
      and expires_at > pg_catalog.now() and revoked_at is null and approved_at is null
    returning * into result;
  end if;
  if result.quote_id is null then
    select * into result from public.nova_quote_shares
    where token_hash = extensions.digest(p_token, 'sha256')
      and revoked_at is null and (expires_at > pg_catalog.now() or approved_at is not null);
  end if;
  if result.quote_id is null then return null; end if;
  return pg_catalog.jsonb_build_object('document', result.document, 'approved_at', result.approved_at, 'expires_at', result.expires_at);
end;
$$;

create or replace function public.nova_quote_link(p_token text, p_name text default null)
returns jsonb language sql security invoker set search_path = ''
as $$ select nova_private.quote_link(p_token, p_name) $$;

revoke all on function nova_private.quote_link(text,text) from public, anon, authenticated;
revoke all on function public.nova_quote_link(text,text) from public, anon, authenticated;
grant execute on function nova_private.quote_link(text,text) to anon, authenticated;
grant execute on function public.nova_quote_link(text,text) to anon, authenticated;
commit;
