import { PROJECT_REF, stripeReconciliationRequest } from './cloud.js';

export function createStripeReconciliation({ $, money, invoiceById, invoiceBalance, showMobileNotice }) {
  const settings=$('stripeReconciliationForm');
  const dialog=$('stripeInvoiceDialog');
  const form=$('stripeInvoiceForm');
  const status=$('stripeReconciliationStatus');
  const receipt=$('stripeInvoiceResult');
  let active=null;
  let loading=false;

  function row(event) {
    const card=document.createElement('article');
    card.className='row-card';
    const heading=document.createElement('h4');
    heading.textContent=[event.invoice,event.status].filter(Boolean).join(' · ');
    const detail=document.createElement('p');
    detail.textContent=[event.cents!=null?money(event.cents/100):'',event.live?'':'Prueba',new Date(event.at).toLocaleString('es-PR')].filter(Boolean).join(' · ');
    card.append(heading,detail);
    return card;
  }

  function render(config) {
    $('stripeWebhookUrl').value='https://'+PROJECT_REF+'.supabase.co/functions/v1/nova-stripe-webhook?connection='+config.endpoint;
    settings.elements.namedItem('url').value=config.paymentUrl||'';
    settings.elements.namedItem('secret').value='';
    status.textContent=config.connected
      ? (config.live?'Configuración de producción guardada.':'Configuración de prueba guardada. Los eventos de prueba no suman cobros.')
      : 'Configura la firma de Stripe para habilitar la conciliación.';
    const events=$('stripeReconciliationEvents');
    events.replaceChildren(...(config.events||[]).map(row));
    if(!events.children.length){
      const empty=document.createElement('p');empty.className='empty';empty.textContent='Todavía no hay eventos de cobro.';events.append(empty);
    }
  }

  async function open() {
    if(loading)return;
    loading=true;
    try { render(await stripeReconciliationRequest('nova_stripe_setup',{})); }
    catch(error) { status.textContent=error.message; }
    finally { loading=false; }
  }

  settings.addEventListener('submit',async event=>{
    event.preventDefault();
    if(loading)return;
    const button=settings.querySelector('[type=submit]');
    const data=new FormData(settings);
    loading=button.disabled=true;
    try {
      const url=new URL(data.get('url').trim());
      if(url.origin!=='https://buy.stripe.com'||url.username||url.password)throw Error('Usa un Payment Link de buy.stripe.com.');
      url.search='';url.hash='';
      render(await stripeReconciliationRequest('nova_stripe_setup',{p_url:url.href,p_signing_secret:data.get('secret').trim()}));
    } catch(error){status.textContent=error.message;}
    finally{settings.elements.namedItem('secret').value='';loading=button.disabled=false;}
  });

  function openInvoice(id) {
    const invoice=invoiceById(id);
    if(!invoice)return;
    const balance=invoiceBalance(invoice);
    if(balance<=0)return;
    active=id;
    form.reset();
    const amount=form.elements.namedItem('amount');
    amount.value=amount.max=balance.toFixed(2);
    $('stripeInvoiceBalance').textContent=[invoice.number,'Balance '+money(balance)].filter(Boolean).join(' · ');
    $('stripeInvoiceFeedback').textContent='';
    receipt.hidden=true;
    dialog.showModal();
  }

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=form.querySelector('[type=submit]');
    if(button.disabled||!active)return;
    receipt.hidden=true;
    button.disabled=true;
    const feedback=$('stripeInvoiceFeedback');
    try {
      const amount=Math.round(Number(form.elements.namedItem('amount').value)*100);
      const result=await stripeReconciliationRequest('nova_stripe_invoice_link',{p_invoice_id:active,p_amount_cents:amount});
      $('stripeInvoiceUrl').value=result.url;
      receipt.hidden=false;
      feedback.textContent='Importe a pagar: '+money(result.cents/100)+(result.live?'':' · Enlace de prueba');
    }catch(error){feedback.textContent=error.message;}
    finally{button.disabled=false;}
  });

  $('stripeInvoiceClose').addEventListener('click',()=>dialog.close());
  $('stripeReconciliationRefresh').addEventListener('click',open);
  for(const [button,input] of [['stripeWebhookCopy','stripeWebhookUrl'],['stripeInvoiceCopy','stripeInvoiceUrl']]){
    $(button).addEventListener('click',async()=>{
      const field=$(input);
      try { await navigator.clipboard.writeText(field.value);showMobileNotice('Enlace copiado.','ok'); }
      catch { field.focus();field.select(); }
    });
  }
  return {open,openInvoice};
}
