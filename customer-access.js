import { customerAccessRequest } from './cloud.js';

const tokenHex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2,'0')).join('');
const uuid = /^[a-f0-9-]{36}$/;

export function createCustomerAccess({ $, state, esc, clientBy, showMobileNotice, remember, startClient }) {
  const clientSelect=$('customerPortalClient');
  const list=$('customerRequestList');
  const secretLinks=new Map();
  let busy=false;
  let requests=[];
  let channels=[];

  function getLink(id) {
    if(secretLinks.has(id))return secretLinks.get(id);
    const item=state.customerLinks.find(row=>row.channelId===id);
    if(!item||!(/^[a-f0-9]{64}$/).test(item.token))return '';
    const url=new URL('customer-public.html',location.href);
    url.hash=item.token;
    return url.href;
  }

  function render() {
    const current=clientSelect.value;
    clientSelect.replaceChildren(new Option('Seleccionar cliente',''),...state.clients.map(client=>new Option(client.name,client.id)));
    if(state.clients.some(client=>client.id===current))clientSelect.value=current;
    $('customerChannelList').innerHTML=channels.length?channels.map(row=>{
      const client=row.purpose==='portal' ? clientBy(row.client_id).name || 'Cliente' : 'Formulario público';
      const expired=new Date(row.expires_at)<=new Date();
      return `<article class="row-card"><h4>${esc(client)}</h4><p>${row.revoked_at?'Cancelado':expired?'Vencido':'Activo'} · ${esc(new Date(row.expires_at).toLocaleDateString('es-PR'))}</p>
      <div class="actions">
      ${getLink(row.channel_id)&&!row.revoked_at&&!expired?`<button type="button" data-channel-open="${esc(row.channel_id)}">Ver enlace</button>`:''}
      ${row.revoked_at||expired?'':`<button type="button" data-channel-revoke="${esc(row.channel_id)}">Cancelar acceso</button>`}
      </div></article>`;
    }).join(''):'<p class="empty">No hay enlaces de acceso registrados.</p>';
    const filter=$('customerRequestStatus').value;
    const rows=requests.filter(row=>!filter||filter===row.status);
    list.innerHTML=rows.length?rows.map(row=>{
      const statuses=['Nueva','Contactada','Agendada','Cerrada'];
      const digits=String(row.phone).replace(/\D/g,'');
      const whatsapp=digits.length===10?'1'+digits:digits;
      return `<article class="row-card"><div class="top"><h4>${esc(row.name)}</h4><span>${esc(new Date(row.created_at).toLocaleDateString('es-PR'))}</span></div>
      <p>${esc(row.phone)} · ${esc(row.address)}${row.source?' · '+esc(row.source):''}</p><p>${esc(row.request)}</p>
      <label>Estado<select data-request-status="${esc(row.id)}">${statuses.map(value=>`<option value="${value}" ${value===row.status?'selected':''}>${value}</option>`).join('')}</select></label>
      <div class="actions"><button type="button" data-request-client="${esc(row.id)}">Crear ficha de cliente</button>
      ${whatsapp?`<a href="https://wa.me/${whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`:''}</div></article>`;
    }).join(''):'<p class="empty">No hay solicitudes para este filtro.</p>';
  }

  async function open() {
    render();
    try {
      const [links,inbox]=await Promise.all([
        customerAccessRequest('nova_public_channels','?select=channel_id,purpose,client_id,expires_at,revoked_at&order=expires_at.desc&limit=100'),
        customerAccessRequest('nova_service_requests','?select=id,name,phone,address,request,source,status,created_at&order=created_at.desc&limit=250'),
      ]);
      channels=links || [];
      requests=inbox || [];
      render();
    } catch(error) {
      if(navigator.onLine)showMobileNotice(error.message,'danger');
    }
  }

  function showLink(id) {
    const value=getLink(id);
    if(!value)return;
    $('customerChannelUrl').value=value;
    $('customerChannelDialog').showModal();
  }

  async function create(purpose, clientId='') {
    if (busy) return;
    busy=true;
    try {
      if (purpose==='portal'&&!state.clients.some(row=>row.id===clientId)) throw Error('Selecciona un cliente.');
      const active=channels.find(row=>row.purpose===purpose&&row.client_id===clientId&&!row.revoked_at&&new Date(row.expires_at)>new Date());
      if (active) {
        if(getLink(active.channel_id))showLink(active.channel_id);
        else showMobileNotice('Ya hay un enlace activo. Cancélalo si necesitas generar uno nuevo.');
        return;
      }
      const token=tokenHex(crypto.getRandomValues(new Uint8Array(32)).buffer);
      const hash=tokenHex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
      const id=crypto.randomUUID();
      const expires=new Date(Date.now()+90*24*60*60*1000).toISOString();
      await customerAccessRequest('nova_public_channels','',{method:'POST',body:{channel_id:id,purpose,client_id:clientId,token_hash:'\\x'+hash,expires_at:expires}});
      const url=new URL('customer-public.html',location.href);
      url.hash=token;
      secretLinks.set(id,url.href);
      try { await remember({channelId:id,token}); } catch { showMobileNotice("Copia este enlace antes de cerrar Nova."); }
      await open();
      showLink(id);
    } catch(error) { showMobileNotice(error.message||'No se pudo generar el acceso.','danger'); }
    finally { busy=false; }
  }

  $('customerIntakeLink').addEventListener('click',()=>create('intake'));
  $('customerPortalLink').addEventListener('click',()=>create('portal',clientSelect.value));
  $('customerRefresh').addEventListener('click',open);
  $('customerRequestStatus').addEventListener('change',render);
  $('customerChannelClose').addEventListener('click',()=>$('customerChannelDialog').close());
  $('customerChannelUrl').addEventListener('focus',event=>event.target.select());
  $('customerChannelCopy').addEventListener('click',async()=>{
    const input=$('customerChannelUrl');
    try { await navigator.clipboard.writeText(input.value);showMobileNotice('Enlace copiado.','ok'); }
    catch { input.focus();input.select(); }
  });

  $('customerChannelList').addEventListener('click',async event=>{
    const button=event.target.closest('[data-channel-open],[data-channel-revoke]');
    if (!button) return;
    if(button.dataset.channelOpen){showLink(button.dataset.channelOpen);return;}
    const id=button.dataset.channelRevoke;
    if (!uuid.test(id)||!confirm('¿Cancelar el acceso de este enlace?')) return;
    button.disabled=true;
    try {
      await customerAccessRequest('nova_public_channels','?channel_id=eq.'+id,{method:'PATCH',body:{revoked_at:new Date().toISOString()}});
      secretLinks.delete(id);
      await open();
    } catch(error) { showMobileNotice(error.message,'danger'); }
    finally { button.disabled=false; }
  });

  list.addEventListener('change',async event=>{
    const field=event.target.closest('[data-request-status]');
    if (!field||!uuid.test(field.dataset.requestStatus)) return;
    field.disabled=true;
    try {
      await customerAccessRequest('nova_service_requests','?id=eq.'+field.dataset.requestStatus,{method:'PATCH',body:{status:field.value}});
      await open();
    } catch(error) { showMobileNotice(error.message,'danger'); }
    finally { field.disabled=false; }
  });
  list.addEventListener('click',event=>{
    const button=event.target.closest('[data-request-client]');
    const entry=button&&requests.find(row=>row.id===button.dataset.requestClient);
    if (entry) startClient(entry);
  });

  return { open,render };
}
