begin;
create or replace function nova_private.customer_report(p_token text,p_report text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare link public.nova_public_channels%rowtype; report jsonb; profile jsonb;
begin
 if p_token is null or p_token !~ '^[a-f0-9]{64}$' or p_report !~ '^[a-f0-9-]{36}$' then return null; end if;
 select * into link from public.nova_public_channels where token_hash=extensions.digest(p_token,'sha256')
  and purpose='portal' and revoked_at is null and expires_at>pg_catalog.now();
 if link.channel_id is null then return null; end if;
 select snapshot#>array['records','fieldReports',p_report], snapshot->'profile'
 into report,profile from public.nova_workspaces where owner_id=link.owner_id and (snapshot#>'{records,clients}') ? link.client_id;
 if report is null or report->>'clientId' is distinct from link.client_id or report->'portalVisible' is distinct from 'true'::jsonb then return null; end if;
 return jsonb_build_object(
  'profile',jsonb_build_object('businessName',profile->>'businessName','phone',profile->>'phone',
     'email',profile->>'email','web',profile->>'web','logoPdf',profile->>'logoPdf','logo',profile->>'logo'),
  'asset',report->'equipment',
  'report',jsonb_build_object('clientName',report->>'clientName','date',report->>'date','type',report->>'type',
    'code',report->>'code','symptoms',report->>'symptoms','findings',report->>'findings','work',report->>'work',
    'recommendations',report->>'recommendations','checklist',report->'checklist','before',report->'before',
    'after',report->'after','installation',report->'installation','refrigerantLog',report->'refrigerantLog',
    'photoBefore',report->>'photoBefore','photoAfter',report->>'photoAfter')
 );
end;
$$;
create or replace function public.nova_customer_report(p_token text,p_report text)
returns jsonb language sql security invoker set search_path = ''
as $$ select nova_private.customer_report(p_token,p_report) $$;
revoke all on function nova_private.customer_report(text,text),public.nova_customer_report(text,text) from public,anon,authenticated;
grant execute on function nova_private.customer_report(text,text),public.nova_customer_report(text,text) to anon,authenticated;
commit;
