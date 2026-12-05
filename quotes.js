import { quoteShareRequest } from './cloud.js';
import { invoiceFromApprovedQuote } from './local-db.js';

const cents = amount => Math.round(amount * 100);
const tokenHex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
const route = id => '?quote_id=eq.' + encodeURIComponent(id);
const allowedId = /^[a-f0-9-]{36}$/;
const digest = async token => tokenHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
const canonical = value => {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  return JSON.stringify(value);
};

export function createQuotes({ $, state, today, clientBy, esc, showMobileNotice, money, colRef, docRef, addDoc, updateDoc, openInvoice }) {
  const form = $('quoteForm');
  const lineList = $('quoteEditorLines');
  const proposalList = $('quoteList');
  const client = form.elements.namedItem('clientId');
  const catalog = $('quoteCatalog');
  let remote = new Map();
  let account = '';
  let busy = false;

  function addLine(item = {}) {
    if (lineList.children.length >= 20) return showMobileNotice('Puedes añadir hasta 20 partidas.');
    const area = document.createElement('div');
    area.className = 'mobile-card mobile-form';
    area.innerHTML = `<label>Descripción<input name="description" required maxlength="220" value="${esc(item.description || '')}"></label>
    <div class="field-columns"><label>Cantidad<input name="qty" type="number" min="0.001" max="100000" step="0.001" value="1" required></label>
    <label>Precio ($)<input name="price" type="number" min="0" max="1000000" step="0.01" value="${esc(item.price ?? '')}" required></label></div>
    <label><input name="taxable" type="checkbox" ${item.taxable===false?'':'checked'}> Aplica IVU</label>
    <button type="button" data-quote-remove>Quitar partida</button>`;
    lineList.append(area);
    showTotal();
  }

  function takeLines() {
    return Array.from(lineList.children, area => {
      const get = name => area.querySelector('[name=' + name + ']');
      const price = Number(get('price').value);
      const qty = Number(get('qty').value);
      return { description:get('description').value.trim(), price, qty, taxable:get('taxable').checked, total:cents(price*qty)/100 };
    });
  }

  function totals(items) {
    const taxPercent = Number(state.profile?.tax || 0);
    const subtotal = items.reduce((sum,item)=>sum + cents(item.total),0);
    const taxable = items.filter(item=>item.taxable).reduce((sum,item)=>sum + cents(item.total),0);
    const ivu = Math.round(taxable*taxPercent/100);
    return { subtotal:subtotal/100, ivu:ivu/100, taxPercent, total:(subtotal+ivu)/100 };
  }

  function showTotal() {
    const result = totals(takeLines());
    $('quoteEditorTotal').textContent = 'Total ' + money(result.total) + ' · IVU ' + money(result.ivu);
  }

  function reset() {
    form.reset();
    form.elements.namedItem('validUntil').value = today();
    lineList.replaceChildren();
    addLine();
  }

  function setOptions(select, label, rows, describe) {
    const selected = select.value;
    select.replaceChildren(new Option(label, ''), ...rows.map(row=>new Option(describe(row),row.id)));
    if (rows.some(row=>row.id===selected)) select.value=selected;
  }

  function render() {
    if (account && account !== state.profile?.businessName) remote = new Map();
    account = state.profile?.businessName || '';
    setOptions(client, 'Seleccionar cliente', state.clients, row=>row.name);
    setOptions(catalog, 'Seleccionar partida', state.catalog, row=>row.description + ' · ' + money(row.price));
    const quotes = state.quotes.filter(quote=>quote.proposal).slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    proposalList.innerHTML = quotes.length ? quotes.map(quote => {
      const share = remote.get(quote.id);
      const status = quote.invoiceId ? 'Facturada' : share?.approved_at ? 'Aprobada' : quote.revoked || share?.revoked_at ? 'Enlace cancelado'
        : quote.proposal.validUntil < today() ? 'Vencida' : share ? 'Enviable' : 'Pendiente de compartir';
      const button = (action,label) => `<button type="button" data-quote-action="${action}" data-quote-id="${esc(quote.id)}">${label}</button>`;
      const actions = quote.invoiceId ? button('invoice','Abrir factura') : share?.approved_at ? button('convert','Convertir en factura') :
        quote.revoked || quote.proposal.validUntil < today() ? '' : button('share','Preparar enlace') + (share ? button('cancel','Cancelar enlace') : '');
      return `<article class="row-card"><div class="top"><div><h4>${esc(quote.proposal.title)}</h4><p>${esc(clientBy(quote.clientId).name || quote.clientName)} · ${esc(quote.proposal.number)}</p></div><b>${money(quote.proposal.total)}</b></div>
      <p>${esc(status)} · Vence ${esc(quote.proposal.validUntil)}</p>${share?.approved_by?`<p>Aprobó ${esc(share.approved_by)}</p>`:''}
      <div class="actions">${actions}${quote.invoiceId?'':button('refresh','Consultar estado')}</div></article>`;
    }).join('') : '<p class="empty">No hay cotizaciones guardadas.</p>';
  }

  async function getShare(id) {
    const rows = await quoteShareRequest(route(id) + '&select=quote_id,document,approved_at,approved_by,revoked_at');
    if (rows?.[0]) remote.set(id,rows[0]);
    return rows?.[0];
  }

  async function open() {
    render();
    if (!navigator.onLine) return;
    try {
      const rows = await quoteShareRequest('?select=quote_id,approved_at,approved_by,revoked_at');
      remote = new Map((rows || []).map(row=>[row.quote_id,row]));
      render();
    } catch { /* Drafts remain usable offline and while the connection recovers. */ }
  }

  async function prepareLink(quote) {
    let share = await getShare(quote.id);
    let token = quote.shareToken;
    if (share?.approved_at || share?.revoked_at) return;
    if (!token && share) throw Error('El enlace anterior no está disponible aquí. Cancélalo y crea una nueva cotización.');
    if (!token) {
      token = tokenHex(crypto.getRandomValues(new Uint8Array(32)).buffer);
      await updateDoc(docRef('quotes',quote.id),{shareToken:token});
    }
    if (!share) {
      const end = new Date(quote.proposal.validUntil + 'T23:59:59-04:00').toISOString();
      try {
        await quoteShareRequest('', { method:'POST', body:{
          quote_id:quote.id, token_hash:'\\x' + await digest(token), document:quote.proposal, expires_at:end,
        }});
      } catch (error) {
        if (error.status !== 409) throw error;
      }
      share = await getShare(quote.id);
    }
    const verified = await quoteShareRequest(route(quote.id) + '&select=token_hash');
    if (!share || !verified?.[0] || verified[0].token_hash !== '\\x' + await digest(token)) throw Error('No se pudo verificar el enlace. Consulta el estado antes de compartir.');
    const url = new URL('quote-public.html',location.href);
    url.hash=token;
    const clientInfo=clientBy(quote.clientId);
    let phone=String(clientInfo.phone||clientInfo.whatsapp||'').replace(/\D/g,'');
    if (phone.length===10) phone='1'+phone;
    const message='Hola'+(clientInfo.name?', '+clientInfo.name:'')+'. Puedes revisar y aprobar tu cotización aquí: '+url.href;
    const dialog = $('quoteShareDialog');
    $('quoteShareUrl').value = url.href;
    $('quoteShareWhatsApp').href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
    dialog.showModal();
  }

  form.addEventListener('submit', async event=>{
    event.preventDefault();
    if (busy) return;
    const button = form.querySelector('[type=submit]');
    const data = new FormData(form);
    const items=takeLines();
    const title=data.get('title').trim(),validUntil=data.get('validUntil'),clientId=data.get('clientId');
    const limit=new Date(today()+'T12:00:00Z');
    limit.setUTCDate(limit.getUTCDate()+43);
    if (!title || validUntil < today() || validUntil > limit.toISOString().slice(0,10) || items.some(item=>!item.description||!Number.isFinite(item.total)) || !items.length) {
      return showMobileNotice('Revisa las partidas y usa una fecha de vigencia de hasta 43 días.', 'danger');
    }
    busy=button.disabled=true;
    try {
      const number='COT-'+tokenHex(crypto.getRandomValues(new Uint8Array(5)).buffer).toUpperCase();
      const depositUrl=data.get('depositUrl').trim();
      if (depositUrl) {
        const url=new URL(depositUrl);
        if (url.protocol!=='https:' || url.username || url.password) throw Error('El enlace del depósito debe usar HTTPS.');
      }
      const proposal={ title, validUntil, number, items, depositUrl, notes:data.get('notes').trim(), business:state.profile.businessName, ...totals(items) };
      await addDoc(colRef('quotes'),{ clientId, clientName:clientBy(clientId).name || '', proposal, createdAt:new Date().toISOString() });
      reset();
      $('quoteEditor').open = false;
      showMobileNotice('Cotización guardada.', 'ok');
    } catch (error) { showMobileNotice(error.message,'danger'); }
    finally { busy=button.disabled=false; }
  });
  lineList.addEventListener('input',showTotal);
  lineList.addEventListener('click',event=>{
    const button=event.target.closest('[data-quote-remove]');
    if(button&&lineList.children.length>1){button.closest('.mobile-card').remove();showTotal();}
  });
  $('quoteAddLine').addEventListener('click',()=>addLine());
  $('quoteAddCatalog').addEventListener('click',()=>{
    const item=state.catalog.find(row=>row.id===catalog.value);
    if(item) {
      if(lineList.children.length===1&&!takeLines()[0].description&&!takeLines()[0].price)lineList.replaceChildren();
      addLine(item);
    }
  });
  $('quoteShareClose').addEventListener('click',()=>$('quoteShareDialog').close());
  $('quoteShareUrl').addEventListener('focus',event=>event.target.select());

  proposalList.addEventListener('click',async event=>{
    const button=event.target.closest('[data-quote-action]');
    if (!button || busy) return;
    const id=button.dataset.quoteId;
    if (!allowedId.test(id)) return;
    const quote=state.quotes.find(row=>row.id===id);
    if (!quote) return;
    busy=button.disabled=true;
    try {
      switch(button.dataset.quoteAction) {
        case 'invoice': openInvoice(quote.invoiceId); break;
        case 'share': await prepareLink(quote); break;
        case 'refresh': await getShare(id); break;
        case 'cancel': {
          if (!confirm('¿Cancelar el enlace de esta cotización?')) break;
          const result=await quoteShareRequest(route(id),{
            method:'PATCH',prefer:'return=representation',body:{revoked_at:new Date().toISOString()},
          });
          if (!result?.[0]?.revoked_at) throw Error('El enlace ya se aprobó o se canceló en otro dispositivo.');
          remote.set(id,result[0]);
          await updateDoc(docRef('quotes',id),{revoked:true});
          break;
        }
        case 'convert': {
          const share=await getShare(id);
          if (!share?.approved_at || canonical(share.document)!==canonical(quote.proposal)) throw Error('No se pudo verificar la aprobación para esta versión.');
          const invoice=await invoiceFromApprovedQuote(id,{at:share.approved_at,name:share.approved_by});
          showMobileNotice('Factura creada desde la cotización.', 'ok');
          openInvoice(invoice.id,invoice);
          break;
        }
      }
      render();
    } catch(error) {
      showMobileNotice(error.message || 'No se pudo consultar la cotización.', 'danger');
    } finally {
      busy=button.disabled=false;
    }
  });
  reset();
  return { render,open };
}
