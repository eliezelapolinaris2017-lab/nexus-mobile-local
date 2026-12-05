import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
// Test against a server whose network can actually be cut. WebKit's
// setOffline emulation has returned an internal navigation error before
// service-worker dispatch on Linux. Test real local-server unavailability.
let disconnected=false,networkAttempts=0;
const root=process.cwd(),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 if(disconnected){networkAttempts++;req.socket.destroy();return;}
 try{const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),file=resolve(root,'.'+(path==='/'?'/index.html':path));if(!file.startsWith(root+sep))throw Error('path');const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);}catch{res.writeHead(404);res.end();}
});
await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok);});
const base='http://127.0.0.1:'+server.address().port+'/';
try{
for(const engine of [chromium,webkit]){
 disconnected=false;networkAttempts=0;
 const browser=await engine.launch({headless:true});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR:',e.message);});page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('BROWSER:',m.type(),m.text());});page.on('dialog',d=>d.type()==='prompt'?d.accept('Efectivo'):d.accept());

 const fakeOwner='11111111-1111-4111-8111-111111111111',cloudRows=[],invites=new Map(),quoteShares=new Map(),customerChannels=new Map(),serviceRequests=[],teamMembers=[];let resendCount=0,teamRole='accountant',stripeConfigured=false;
 const officeAppointment={id:'appt-1',version:'v1',title:'Cita de oficina',date:'2026-12-05',time:'10:00',duration:60,technician:'Técnico A'};
 const officeInvoice={id:'inv-1',version:'v1',number:'FAC-OFFICE',date:'2026-12-05',due:'2026-12-12',total:100,pricing:true,items:[{description:'Servicio de oficina',qty:1,price:100,discount:0,taxable:false}]};
 // Use an explicit in-page mock transport in both browsers, so a failed route
 // cannot send test credentials or records to the production Supabase project.
 await context.exposeBinding('__novaTestCloud',async (_source,request)=>{
  const url=new URL(request.url),method=request.method;let body={};try{body=JSON.parse(request.body||'{}');}catch{}
  const reply=(value,status=200)=>({status,value});
  if(method==='OPTIONS')return reply({});
  if(url.pathname==='/rest/v1/rpc/nova_billing_status')return reply({status:'trialing',server_time:'2026-11-19T12:00:00Z',trial_ends_at:'2026-12-03T12:00:00Z',billing_enabled:false});
  if(url.pathname==='/auth/v1/resend'){assert.equal(body.type,'signup');assert.equal(body.email,'test@example.com');assert.ok(url.searchParams.get('redirect_to')?.startsWith('https://'));resendCount++;return reply({});}
  if(url.pathname.startsWith('/auth/v1/token')||url.pathname==='/auth/v1/signup')return reply({access_token:'test-token',refresh_token:'test-refresh',expires_in:3600,user:{id:fakeOwner,email:'test@example.com'}});
  if(url.pathname==='/rest/v1/nova_workspaces'){
   if(method==='POST'){if(cloudRows.length)return reply({message:'duplicate'},409);cloudRows.push({owner_id:fakeOwner,revision:1,snapshot:body.snapshot,updated_at:new Date().toISOString()});return reply(cloudRows,201);}
   if(method==='PATCH'){const n=Number(url.searchParams.get('revision')?.slice(3));if(!cloudRows.length||cloudRows[0].revision!==n)return reply([]);Object.assign(cloudRows[0],{snapshot:body.snapshot,revision:n+1,updated_at:new Date().toISOString()});return reply(cloudRows);}return reply(cloudRows);
  }
  if(url.pathname==='/rest/v1/nova_team_members'){
   if(method==='POST'){teamMembers.push(body);return reply(null,201);}
   return reply(teamMembers);
  }
  if(url.pathname==='/rest/v1/rpc/nova_team_read'){
   if(!body.p_owner)return reply([{name:'Prueba Local',role:teamRole,owner:fakeOwner}]);
   if(teamRole==='office')return reply({business:'Prueba Local',role:'office'});
   return reply({business:'Prueba Local',role:'accountant',invoices:[{number:'FAC-1',date:'2026-12-01',tax:0,total:111.5,cost:50,status:'Pagada'}],payments:[{invoice:'FAC-1',date:'2026-12-01',amount:111.5,method:'ATH Móvil'}],purchases:[],expenses:[],supplierPayments:[],contracts:[]});
  }
  if(url.pathname==='/rest/v1/rpc/nova_office_list')return reply({appointments:[officeAppointment],invoices:[officeInvoice]});
  if(url.pathname==='/rest/v1/rpc/nova_office_save'){
   assert.equal(body.p_owner,fakeOwner);
   if(body.p_kind==='services'){
    assert.equal(body.p_id,officeAppointment.id);
    assert.equal(body.p_version,'v1');
    officeAppointment.time=body.p_changes.time;
   }else{
    assert.equal(body.p_id,officeInvoice.id);
    assert.equal(body.p_changes.items[0].price,'115');
    officeInvoice.total=115;
    officeInvoice.notes=body.p_changes.notes;
   }
   return reply({changed:true});
  }
  if(url.pathname==='/rest/v1/rpc/nova_stripe_setup'){
   if(body.p_signing_secret){assert.equal(body.p_url,'https://buy.stripe.com/test_placeholder');stripeConfigured=true;}
   return reply({endpoint:fakeOwner,paymentUrl:stripeConfigured?'https://buy.stripe.com/test_placeholder':null,live:false,connected:stripeConfigured,events:[]});
  }
  if(url.pathname==='/rest/v1/rpc/nova_stripe_invoice_link'){
   assert.equal(body.p_amount_cents,2500);
   return reply({url:'https://buy.stripe.com/test_placeholder?client_reference_id=invoice-reference',live:false,cents:body.p_amount_cents});
  }
  if(url.pathname==='/rest/v1/nova_public_channels'){
   const id=url.searchParams.get('channel_id')?.slice(3);
   if(method==='POST'){customerChannels.set(body.channel_id,body);return reply(null,201);}
   if(method==='PATCH'){const row=customerChannels.get(id);if(row)Object.assign(row,body);return reply(null);}
   return reply([...customerChannels.values()]);
  }
  if(url.pathname==='/rest/v1/nova_service_requests'){
   const row=serviceRequests.find(item=>item.id===url.searchParams.get('id')?.slice(3));
   if(method==='PATCH'){if(row)Object.assign(row,body);return reply(null);}
   return reply(serviceRequests);
  }
  if(['/rest/v1/rpc/nova_customer_channel','/rest/v1/rpc/nova_service_request','/rest/v1/rpc/nova_customer_report'].includes(url.pathname)){
   const hash='\\x'+createHash('sha256').update(body.p_token).digest('hex');
   const channel=[...customerChannels.values()].find(row=>row.token_hash===hash&&!row.revoked_at);
   if(!channel)return reply(null);
   if(url.pathname.endsWith('nova_customer_report'))return reply(channel.purpose==='portal'?{profile:{businessName:'Prueba Local'},asset:{location:'Mini-split sala'},report:{date:'2026-12-01',type:'Diagnóstico',findings:'Diagnóstico de prueba'}}:null);
   if(url.pathname.endsWith('nova_service_request')){
    if(channel.purpose!=='intake')return reply(false);
    serviceRequests.push({id:'33333333-3333-4333-8333-333333333333',name:body.p_name,phone:body.p_phone,address:body.p_address,request:body.p_message,source:body.p_source,status:'Nueva',created_at:new Date().toISOString()});
    return reply(true);
   }
   return reply(channel.purpose==='portal'?{purpose:'portal',business:'Prueba Local',updatedAt:new Date().toISOString(),equipment:[{location:'Mini-split sala'}],appointments:[],reports:[{date:'2026-12-01',type:'Diagnóstico',unit:'Mini-split sala',reportId:'22222222-2222-4222-8222-222222222222'}],maintenance:[],invoices:[{number:'FAC-1',total:111.5,balance:25}]}:{purpose:'intake',business:'Prueba Local'});
  }
  if(url.pathname==='/rest/v1/nova_quote_shares'){
   const id=url.searchParams.get('quote_id')?.slice(3);
   if(method==='POST'){if(quoteShares.has(body.quote_id))return reply({message:'duplicate'},409);quoteShares.set(body.quote_id,body);return reply(null,201);}
   if(method==='PATCH'){const row=quoteShares.get(id);if(!row||row.approved_at)return reply([]);Object.assign(row,body);return reply([row]);}
   return reply(id?[quoteShares.get(id)].filter(Boolean):[...quoteShares.values()]);
  }
  if(url.pathname==='/rest/v1/rpc/nova_quote_link'){
   const hash='\\x'+createHash('sha256').update(body.p_token).digest('hex');
   const row=[...quoteShares.values()].find(share=>share.token_hash===hash&&!share.revoked_at);
   if(!row)return reply(null);
   if(body.p_name&&!row.approved_at){row.approved_at=new Date().toISOString();row.approved_by=body.p_name;}
   return reply({document:row.document,approved_at:row.approved_at,expires_at:row.expires_at});
  }
  if(url.pathname==='/functions/v1/nova-confirmations'){if(body.action==='provision')return reply({ok:true});if(body.action==='create'){invites.set(body.id,{id:body.id,token:body.token,state:'pending'});return reply({ok:true});}if(body.action==='revoke'){if(invites.has(body.id))invites.get(body.id).state='revoked';return reply({ok:true});}if(body.action==='status')return reply({items:body.ids.map(id=>invites.get(id)).filter(Boolean)});if(body.action==='confirm'){const i=[...invites.values()].find(i=>i.token===body.token);if(!i||i.state==='revoked')return reply({error:'invalid'},410);i.state='confirmed';return reply({state:'confirmed'});}}
  return reply({error:'unmocked'},404);
 });
 await context.addInitScript(()=>{
  // Only the browser's network-state signal is simulated in WebKit;
  // the HTTP server itself rejects every request during the offline phase.
  if(sessionStorage.getItem('nova-test-network-down')==='1')Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});
  const nativeFetch=window.fetch.bind(window);
  window.fetch=async(input,init={})=>{
   const url=typeof input==='string'?input:input.url;
   if(url.startsWith('https://cgpfpxueqciefclonghz.supabase.co/')){
    if(!navigator.onLine)throw new TypeError('Offline in test');
    const r=await window.__novaTestCloud({url,method:init.method||'GET',body:init.body||''});
    return new Response(JSON.stringify(r.value),{status:r.status,headers:{'Content-Type':'application/json'}});
   }
   return nativeFetch(input,init);
  };
 });
 await page.goto(base);await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await page.waitForFunction(()=>!!navigator.serviceWorker.controller);assert.equal(await page.getByText('14 días de acceso completo', {exact:true}).count(),0);await page.locator('#novaLoginPanel').getByRole('button',{name:'Crear cuenta',exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);await page.locator('#novaShowPassword').click();assert.equal(await page.locator('#novaLoginPassword').getAttribute('type'),'text');await page.locator('#novaShowPassword').click();assert.equal(await page.locator('#novaLoginPassword').getAttribute('type'),'password');await page.locator('#novaLoginPanel [name=email]').fill('test@example.com');await page.locator('#novaResendConfirmation').click();await page.waitForFunction(()=>document.querySelector('#novaLoginPanel [data-cloud-status]').textContent.includes('Si tu cuenta está pendiente'));assert.equal(resendCount,1);await page.locator('#novaLoginPanel [name=password]').fill('test-password');await page.locator('#novaLoginPanel [data-mode=login]').click();await page.locator('#localSetupName').fill('Prueba Local');await page.locator('#mobileAuthForm button[type=submit]').click();try{await page.locator('#mobileApp').waitFor({state:'visible',timeout:15000});}catch(e){console.error('ONBOARDING:',await page.locator('#mobileAuthMsg').textContent(),await page.locator('#localSetupName').inputValue());console.error('DB:',await page.evaluate(async()=>{try{return await (await import('/local-db.js')).getProfile()}catch(e){return String(e)}}));throw e;}await page.locator('#novaBillingTitle').getByText('Facturación pendiente',{exact:true}).waitFor({state:'attached'});assert.equal(await page.locator('.nova-tile').count(),6);const officialLogo=await page.locator('.nova-header-logo').evaluate(img=>({src:img.getAttribute('src'),loaded:img.complete&&img.naturalWidth>0,width:img.getBoundingClientRect().width}));assert.equal(officialLogo.src,'nova-icon-180.png');assert.ok(officialLogo.loaded&&officialLogo.width>=40);assert.equal(await page.locator('header .nova-mark').count(),0);await page.locator('nav [data-tab=mMore]').click();await page.locator('#mMore [data-tab=mHvac]').click();await page.locator('#hvacQuery').fill('EC 07');await page.locator('#hvacBrand').selectOption('Midea');await page.locator('#hvacResults').getByText('EC07',{exact:true}).waitFor();await page.locator('nav [data-tab=mMore]').click();const iconSize=await page.locator('#mMore [data-tab=mHvac] svg').evaluate(el=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height}));assert.ok(iconSize.w>=40&&iconSize.h>=40);await page.locator('nav [data-tab=mDashboard]').click();await page.locator('.nova-metric').first().waitFor();assert.equal(await page.locator('.nova-metric').count(),4);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await page.locator('#mobileApp').waitFor({state:'visible'});
 await page.locator('nav [data-tab=mClients]').click();await page.locator('#mNewClientPanel summary').click();await page.locator('#mClientName').fill('Cliente de prueba');await page.locator('#mClientPhone').fill('7875550100');await page.locator('#mClientForm button[type=submit]').click();
 await page.locator('#mInvoice.active').waitFor();await page.locator('[data-line-field=description]').first().fill('Servicio de prueba');await page.locator('[data-line-field=price]').first().fill('100');
 assert.match(await page.locator('#mInvTotal').innerText(),/111[.,]50/);
 await page.locator('#mSaveInvoice').click();await page.locator('#mDocModal:not(.hidden)').waitFor();
 assert.match(await page.locator('#mDocPreview').innerText(),/Cliente de prueba/);
 const layout=await page.evaluate(async()=>{const {renderInvoicePdf}=await import('/invoice-pdf.js');const invoice={id:'test',number:'FAC-2026-0002',date:'2026-11-19',dueDate:'2026-12-04',clientName:'Cliente prueba',items:[{description:'Mantenimiento preventivo',qty:1,price:75}],notes:'Gracias por confiar en nuestros servicios.'};const data={profile:{businessName:'Empresa de prueba',address:'Puerto Rico',email:'correo@example.com'},client:{phone:'7875550100',address:'Dirección de prueba'},invoice,totals:{subtotal:75,discount:0,ivu:8.63,taxPercent:11.5,total:83.63},paid:83.63,balance:0,status:'Pagada',paymentTerms:'Pago registrado',lineNet:i=>i.qty*i.price-(i.discount||0)};const doc=renderInvoicePdf(window.jspdf.jsPDF,data);const big=renderInvoicePdf(window.jspdf.jsPDF,{...data,invoice:{...invoice,items:Array.from({length:60},(_,i)=>({description:'Servicio '+i,qty:1,price:75}))}});return {pages:doc.internal.getNumberOfPages(),width:doc.internal.pageSize.getWidth(),height:doc.internal.pageSize.getHeight(),longPages:big.internal.getNumberOfPages(),header:doc.output().slice(0,5)};});assert.equal(layout.pages,1);assert.equal(layout.width,612);assert.equal(layout.height,792);assert.equal(layout.header,'%PDF-');assert.ok(layout.longPages>1);

 const downloadPromise=page.waitForEvent('download');await page.locator('#mDownloadDoc').click();const download=await downloadPromise;assert.match(download.suggestedFilename(),/\.pdf$/);await page.locator('#mCloseDoc').click();
 const workspace=()=>page.evaluate(async()=>{const m=await import('/local-db.js');return m.exportWorkspace();});
 let backup=await workspace();assert.equal(Object.keys(backup.records.clients).length,1);assert.equal(Object.keys(backup.records.invoices).length,1);
 await page.locator('nav [data-tab=mMore]').click();await page.locator('#mMore [data-tab=mAgenda]').click();await page.locator('#agendaNew').click();await page.locator('#agendaTech').fill('Técnico A');await page.locator('#agendaZone').fill('Trujillo Alto');
 await page.locator('#agendaClient').selectOption(Object.keys(backup.records.clients)[0]);await page.locator('#agendaTitle').fill('Cita de agenda');await page.locator('#agendaTime').fill('09:30');await page.locator('#agendaSave').click();await page.locator('#confirmShareDialog').waitFor({state:'visible'});const prepared=await page.locator('#confirmMessage').inputValue();assert.match(prepared,/Cliente de prueba/);assert.match(prepared,/9:30 a\. m\./);assert.match(prepared,/Prueba Local/);await page.locator('#confirmWhatsApp').waitFor({state:'visible'});assert.match(await page.locator('#confirmWhatsApp').getAttribute('href'),/^https:\/\/wa.me\/17875550100\?text=/);await page.waitForFunction(()=>document.getElementById('confirmMessage').value.includes('confirmar.html#'));assert.match(await page.locator('#confirmShareStatus').textContent(),/Enlace listo/);await page.locator('#confirmShareClose').click();await page.locator('#mAgendaList').getByText('Cita de agenda',{exact:true}).waitFor();
 await page.locator('.nova-bell').click();await page.locator('#novaAlertsList').getByText('Cita por confirmar',{exact:true}).waitFor();await page.locator('#novaAlertsList [data-alert-share]').click();await page.locator('#confirmShareDialog').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('confirmMessage').value.includes('confirmar.html#'));await page.locator('#confirmShareClose').click();
 await page.locator('#mAgendaList [data-agenda-edit]').click();await page.locator('#agendaTime').fill('10:30');await page.locator('#agendaSave').click();await page.locator('#confirmShareDialog').waitFor({state:'visible'});assert.match(await page.locator('#confirmMessage').inputValue(),/10:30 a\. m\./);await page.locator('#confirmShareClose').click();await page.locator('#mAgendaList').getByText('10:30 a. m.',{exact:true}).waitFor();
 await page.locator('#mAgendaList [data-agenda-done]').click();await page.locator('#mAgendaList').getByText('Completado',{exact:true}).waitFor();
 const agendaBackup=await workspace();assert.equal(Object.values(agendaBackup.records.services)[0].time,'10:30');assert.equal(Object.values(agendaBackup.records.services)[0].status,'Completado');
 assert.equal(Object.values(backup.records.invoices)[0].total,111.5);
 await page.locator('nav [data-tab=mServices]').click();await page.locator('#mServices summary').click();await page.locator('#localServiceClient').selectOption(Object.keys(backup.records.clients)[0]);await page.locator('#localServiceTitle').fill('Mantenimiento preventivo prueba');await page.locator('#localServiceForm button[type=submit]').click();await page.locator('#mServiceList').getByText('Mantenimiento preventivo prueba',{exact:true}).waitFor();await page.locator('#mServiceList [data-local-complete]').click();await page.locator('#mServiceList [data-local-complete]').waitFor({state:'detached'});const maintenanceBackup=await workspace();const follow=Object.values(maintenanceBackup.records.followups).find(f=>f.autoMaintenance);assert.ok(follow);assert.equal(follow.intervalMonths,6);assert.equal(follow.type,'Mantenimiento');console.log(engine.name()+': seguimiento preventivo persistido');
 await page.locator('nav [data-tab=mMore]').click();await page.locator('#mMore [data-tab=mReceivable]').click();
 await page.locator('#mReceivableList [data-partial-payment]').first().click();
 await page.locator('#mPartialPaymentForm [name=amount]').fill('25');
 await page.locator('#mPartialPaymentForm [name=kind]').selectOption('Depósito');
 await page.locator('#mPartialPaymentForm button[type=submit]').click();
 await page.locator('#mPartialPaymentDialog').waitFor({state:'hidden'});
 await page.waitForFunction(async()=>Object.keys((await (await import('/local-db.js')).exportWorkspace()).records.payments).length===1);
 backup=await workspace();assert.equal(Object.values(backup.records.payments)[0].amount,25);
 await page.locator('#mReceivableList [data-mark-paid]').first().click();
 await page.waitForFunction(async()=>Object.keys((await (await import('/local-db.js')).exportWorkspace()).records.payments).length===2);
 backup=await workspace();assert.equal(Object.values(backup.records.payments).reduce((total,payment)=>total+payment.amount,0),111.5);
 await page.locator('nav [data-tab=mMore]').click();await page.locator('#mMore [data-tab=mFinance]').click();
 await page.locator('[data-fin-page=expenses]').click();await page.locator('#finExpenseForm').locator('..').locator('summary').click();await page.locator('#finExpenseDescription').fill('Combustible prueba');await page.locator('#finExpenseAmount').fill('20');await page.locator('#finExpenseForm button[type=submit]').click();await page.locator('#finExpenseList').getByText('Combustible prueba',{exact:true}).waitFor();
 await page.locator('[data-fin-page=purchases]').click();await page.locator('#finSupplierForm').locator('..').locator('summary').click();await page.locator('#finSupplierName').fill('Suplidor prueba');await page.locator('#finSupplierForm button[type=submit]').click();await page.locator('#finSupplierList').getByText('Suplidor prueba',{exact:true}).waitFor();
 await page.locator('#finPurchaseForm').locator('..').locator('summary').click();await page.locator('#finPurchaseSupplier').selectOption({label:'Suplidor prueba'});await page.locator('#finPurchaseDescription').fill('Compra prueba');await page.locator('#finPurchaseAmount').fill('50');await page.locator('#finPurchaseForm button[type=submit]').click();await page.locator('#finPurchaseList').getByText('Compra prueba',{exact:true}).waitFor();
 await page.locator('#finPurchaseList [data-fin-pay]').click();await page.locator('#finPayAmount').fill('10');await page.locator('#finPayForm button[type=submit]').click();await page.locator('#finPayDialog').waitFor({state:'hidden'});
 await page.locator('[data-fin-page=overview]').click();await page.waitForFunction(()=>document.getElementById('finProfit').textContent.includes('70.00'));
 const financeBackup=await workspace();assert.equal(Object.values(financeBackup.records.expenses)[0].amount,20);assert.equal(Object.values(financeBackup.records.purchasePayments)[0].amount,10);
 const financeDownload=page.waitForEvent('download');await page.locator('#finReport').click();assert.match((await financeDownload).suggestedFilename(),/^nova-finanzas-.*\.pdf$/);

 await page.locator('nav [data-tab=mClients]').click();
 await page.locator('#mClientList [data-field-client]').first().click();
 await page.locator('#fieldNewAsset').click();
 await page.locator('#fieldAssetForm [name=location]').fill('Mini-split sala');
 await page.locator('#fieldAssetForm [name=serial]').fill('NOVA-123');
 await page.locator('#fieldAssetForm [name=refrigerant]').selectOption('R-410A');
 await page.locator('#fieldAssetForm button[type=submit]').click();
 await page.getByRole('heading',{name:'Mini-split sala',exact:true}).waitFor();
 await page.locator('#fieldNewReport').click();
 await page.locator('#fieldReportForm [name=type]').selectOption('Instalación');
 await page.locator('#fieldReportForm [name=findings]').fill('Operación verificada.');
 await page.locator('#fieldChecklist input').first().check();
 await page.locator('#fieldReportForm summary').filter({hasText:'Mediciones después'}).click();
 await page.locator('#fieldReportForm [name="after.suction"]').fill('118.4');
 await page.locator('#fieldReportForm [name="after.suctionLine"]').fill('55');
 await page.locator('[data-field-calculate=after]').click();
 assert.equal(await page.locator('#fieldReportForm [name="after.superheat"]').inputValue(),'15.0');
 await page.locator('#fieldReportForm button[type=submit]').click();
 await page.locator('#fieldReports').getByText('Operación verificada.').waitFor();
 assert.match(await page.locator('#fieldNextService').textContent(),/Próximo mantenimiento/);
 const fieldDownload=page.waitForEvent('download');
 await page.locator('#fieldReports [data-field-pdf]').click();
 assert.match((await fieldDownload).suggestedFilename(),/^nova-informe-.*\.pdf$/);
 const equipmentBackup = await workspace();
 assert.equal(Object.values(equipmentBackup.records.fieldReports)[0].after.superheat,15);
 assert.equal(Object.values(equipmentBackup.records.fieldReports)[0].equipment.serial,'NOVA-123');
 assert.equal(Object.values(equipmentBackup.records.followups).filter(row=>row.sourceType==='equipment-report').length,1);
 const qrLabel=page.waitForEvent('download');
 await page.locator('#fieldQrLabel').click();
 assert.match((await qrLabel).suggestedFilename(),/^nova-etiqueta-qr-.*\.pdf$/);
 await page.locator('nav [data-tab=mDashboard]').click();
 await page.evaluate(id=>{location.hash='equipo='+id;},Object.keys(equipmentBackup.records.assets)[0]);
 await page.getByRole('heading',{name:'Mini-split sala',exact:true}).waitFor();
 await page.evaluate(()=>{history.replaceState(null,'',location.pathname);});


 await page.locator('nav [data-tab=mMore]').click();
 await page.getByRole('button',{name:/Refrigerantes/}).click();
 await page.locator('#refrigerantOunces').fill('24');
 assert.equal(await page.locator('#refrigerantPounds').inputValue(),'1.5');
 await page.locator('#refrigerantPounds').fill('2,25');
 assert.equal(await page.locator('#refrigerantOunces').inputValue(),'36');
 await page.locator('#refrigerantPounds').fill('-1');
 assert.equal(await page.locator('#refrigerantPounds').getAttribute('aria-invalid'),'true');
 assert.equal(await page.locator('#refrigerantOunces').inputValue(),'');
 assert.deepEqual(await page.locator('#refrigerantRows tr').filter({hasText:/^40\.0/}).locator('td').allTextContents(),['118.8','118.4']);
 await page.locator('#refrigerantSelect').selectOption('R-454B');
 assert.deepEqual(await page.locator('#refrigerantRows tr').filter({hasText:/^220\.0/}).locator('td').allTextContents(),['78.8','81.1']);
 await page.locator('#refrigerantTemperatureUnit').selectOption('C');
 assert.deepEqual(await page.locator('#refrigerantRows tr').filter({hasText:/^220\.0/}).locator('td').allTextContents(),['26.0','27.3']);
 await page.locator('#refrigerantLookupValue').fill('110');
 assert.match(await page.locator('#refrigerantLookupResult').innerText(),/Líquido .*Vapor/);
 await page.locator('#refrigerantPounds').fill('1');
 assert.equal(await page.locator('#refrigerantGrams').inputValue(),'453.59237');
 for(const [id,value] of Object.entries({FactoryOz:'32',IncludedFeet:'15',InstalledFeet:'25',OzPerFoot:'0.2'}))await page.locator('#refrigerant'+id).fill(value);
 assert.match(await page.locator('#refrigerantChargeResult').innerText(),/2 oz .*34 oz/);

 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);

 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mFinance]').click();
 await page.locator('[data-fin-page=overview]').click();
 const csvDownload=page.waitForEvent('download');
 await page.locator('#finCsv').click();
 assert.match((await csvDownload).suggestedFilename(),/^nova-movimientos-.*\.csv$/);
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mRecords]').click();
 await page.locator('#novaGlobalSearch').fill('NOVA-123');
 await page.locator('#novaSearchResults').getByText('Mini-split sala').waitFor();
 await page.locator('#novaAuditPanel summary').click();
 await page.locator('#novaAuditList').getByText('Creación · Informe técnico').first().waitFor();
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mCatalog]').click();
 await page.locator('#catalogEditor summary').click();
 await page.locator('#catalogForm [name=description]').fill('Mantenimiento de catálogo');
 await page.locator('#catalogForm [name=price]').fill('85');
 await page.locator('#catalogForm button[type=submit]').click();
 await page.locator('#catalogList').getByText('Mantenimiento de catálogo').waitFor();
 await page.locator('nav [data-tab=mDashboard]').click();
 await page.locator('#mDashboard [data-tab=mInvoice]').first().click();
 await page.locator('#mInvoiceCatalog').selectOption({label:'Mantenimiento de catálogo · $85.00'});
 await page.locator('#mInvoiceCatalogAdd').click();
 await page.waitForFunction(()=>[...document.querySelectorAll('#mInvoiceLines textarea')].some(input=>input.value==='Mantenimiento de catálogo'));
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mFinance]').click();
 await page.locator('[data-fin-page=inventory]').click();
 await page.locator('#finStockForm').locator('..').locator('summary').click();
 await page.locator('#finStockName').fill('Capacitor de prueba');
 await page.locator('#finStockQty').fill('6');
 await page.locator('#finStockCost').fill('10');
 await page.locator('#finStockForm button[type=submit]').click();
 await page.locator('#finStockList').getByText('Capacitor de prueba').waitFor();
 await page.locator('#finLocationForm').locator('..').locator('summary').click();
 await page.locator('#finLocationName').fill('Van 1');
 await page.locator('#finLocationForm button[type=submit]').click();
 await page.locator('#finTransferForm').locator('..').locator('summary').click();
 await page.locator('#finTransferProduct').selectOption({label:'Capacitor de prueba · 6 disponibles'});
 await page.locator('#finTransferTo').selectOption({label:'Van 1'});
 await page.locator('#finTransferQty').fill('4');
 await page.locator('#finTransferForm button[type=submit]').click();
 await page.locator('#finMovementList').getByText('Traslado · Capacitor de prueba').waitFor();
 await page.locator('#finUsageForm').locator('..').locator('summary').click();
 await page.locator('#finUsageProduct').selectOption({label:'Capacitor de prueba · 6 disponibles'});
 await page.locator('#finUsageInvoice').selectOption({index:1});
 await page.locator('#finUsageLocation').selectOption({label:'Van 1'});
 await page.locator('#finUsageQty').fill('2');
 await page.locator('#finUsageForm button[type=submit]').click();
 await page.locator('#finMovementList').getByText('Consumo · Capacitor de prueba').waitFor();
 await page.locator('#finReturnForm').locator('..').locator('summary').click();
 await page.locator('#finReturnUsage').selectOption({index:1});
 await page.locator('#finReturnForm button[type=submit]').click();
 await page.locator('#finMovementList').getByText('Devolución · Capacitor de prueba').waitFor();
 const inventoryBackup=await workspace();
 const savedProduct=Object.values(inventoryBackup.records.inventory)[0];
 const vehicleId=Object.keys(inventoryBackup.records.stockLocations)[0];
 assert.equal(savedProduct.stock,5);
 assert.equal(savedProduct.locations.warehouse,2);
 assert.equal(savedProduct.locations[vehicleId],3);
 assert.equal(Object.values(inventoryBackup.records.stockUsage)[0].returnedCost,10);
 await page.locator('[data-fin-page=purchases]').click();
 await page.locator('#finOrderPanel summary').click();
 await page.locator('#finOrderSupplier').selectOption({label:'Suplidor prueba'});
 await page.locator('#finOrderDescription').fill('Orden para reparar unidad');
 await page.locator('#finOrderPrice').fill('40');
 await page.locator('#finOrderForm button[type=submit]').click();
 await page.locator('#finOrdersList').getByText('OC 1 · Orden para reparar unidad').waitFor();
 const orderDownload=page.waitForEvent('download');
 await page.locator('#finOrdersList [data-fin-order-pdf]').click();
 assert.equal((await orderDownload).suggestedFilename(),'orden-de-compra-1.pdf');
 await page.locator('#finOrdersList [data-fin-order-receive]').click();
 assert.equal(await page.locator('#finPurchaseAmount').inputValue(),'40.00');
 await page.locator('#finPurchaseOriginal').setInputFiles({name:'original.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4')});
 await page.locator('#finPurchaseForm button[type=submit]').click();
 await page.locator('#finOrdersList').getByText(/Recibida/).waitFor();
 const originalDownload=page.waitForEvent('download');
 await page.locator('#finPurchaseList [data-fin-purchase-original]').click();
 assert.equal((await originalDownload).suggestedFilename(),'original.pdf');
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mContracts]').click();
 await page.locator('#contractEditor summary').click();
 await page.locator('#contractForm [name=clientId]').selectOption({index:1});
 await page.locator('#contractForm [name=name]').fill('Contrato anual de prueba');
 await page.locator('#contractForm [name=end]').fill('2099-12-31');
 await page.locator('#contractEquipment input').check();
 await page.locator('#contractForm button[type=submit]').click();
 await page.locator('#contractList').getByText('Contrato anual de prueba').waitFor();
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mField]').click();
 await page.getByRole('button',{name:'Mini-split sala',exact:true}).click();
 await page.locator('#fieldNewReport').click();
 await page.locator('#fieldReportForm [name=type]').selectOption('Mantenimiento preventivo');
 await page.locator('#fieldReportForm [name=contractId]').selectOption({label:'Contrato anual de prueba'});
 await page.locator('#fieldReportForm [name=findings]').fill('Visita cubierta por el contrato.');
 await page.locator('#fieldReportForm button[type=submit]').click();
 await page.locator('#fieldReports').getByText('Visita cubierta por el contrato.').waitFor();
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mContracts]').click();
 await page.locator('#contractList').getByText(/1 de 2 visitas realizadas/).waitFor();



 await page.evaluate(async()=>{const m=await import('/local-db.js');const b=await m.exportWorkspace();await m.restoreWorkspace(b);});
 // Verify the actual application shell is present before disconnecting.
 const cached=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;const cache=await caches.keys();const names=cache.filter(x=>x.startsWith('nexus-mobile-local-'));const c=await caches.open(names.at(-1));return {controlled:!!navigator.serviceWorker.controller,html:!!(await c.match(new URL('index.html',reg.scope))),module:!!(await c.match(new URL('maintenance.js',reg.scope)))};});
 assert.deepEqual(cached,{controlled:true,html:true,module:true});
 // WebKit tests use a server-side network cut instead of a browser emulation
 // that has been observed to abort navigation before reaching the worker.
 await page.evaluate(()=>sessionStorage.setItem('nova-test-network-down','1'));
 disconnected=true;
 if(engine===chromium)await context.setOffline(true);
 await page.reload();await page.locator('#mobileApp').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>navigator.onLine),false);assert.equal(await page.locator('#mobileBusiness').innerText(),'Prueba Local');
 await page.locator('nav [data-tab=mMore]').click();
 await page.getByRole('button',{name:/Refrigerantes/}).click();
 await page.locator('#refrigerantSelect').selectOption('R-407C');
 assert.deepEqual(await page.locator('#refrigerantRows tr').filter({hasText:/^40\.0/}).locator('td').allTextContents(),['80.2','63.2']);
 await page.locator('#refrigerantOunces').fill('8');
 assert.equal(await page.locator('#refrigerantPounds').inputValue(),'0.5');
 const offline=await workspace();assert.equal(Object.keys(offline.records.invoices).length,1);assert.equal(Object.keys(offline.records.services).length,2);assert.ok(Object.values(offline.records.services).every(s=>s.status==='Completado'));
 await page.locator('nav [data-tab=mMore]').click();
 await page.getByRole('button',{name:/Equipos e informes/}).click();
 await page.getByRole('button',{name:'Mini-split sala',exact:true}).click();
 await page.locator('#fieldReports article').filter({hasText:'Operación verificada.'}).locator('[data-field-edit-report]').click();
 await page.locator('#fieldReportForm [name=recommendations]').fill('Recomendación sin conexión');
 await page.locator('#fieldReportForm button[type=submit]').click();
 await page.waitForFunction(async()=>Object.values((await (await import('/local-db.js')).exportWorkspace()).records.fieldReports).some(report=>report.recommendations==='Recomendación sin conexión'));
 await page.locator('nav [data-tab=mClients]').click();await page.locator('#mNewClientPanel summary').click();await page.locator('#mClientName').fill('Cliente offline');await page.locator('#mClientForm button[type=submit]').click();
 await page.waitForFunction(async()=>Object.keys((await (await import('/local-db.js')).exportWorkspace()).records.clients).length===2);
 disconnected=false;
 if (engine===chromium) await context.setOffline(false);
 await page.evaluate(()=>sessionStorage.removeItem('nova-test-network-down'));
 await page.reload();
 await page.locator('#mobileApp').waitFor({state:'visible'});
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mQuotes]').click();
 await page.locator('#quoteEditor summary').click();
 await page.locator('#quoteForm [name=clientId]').selectOption({index:1});
 await page.locator('#quoteForm [name=title]').fill('Cotización para instalación');
 await page.locator('#quoteForm [name=description]').fill('Instalación de prueba');
 await page.locator('#quoteForm [name=price]').fill('100');
 await page.locator('#quoteForm [name=depositUrl]').fill('https://example.com/test-deposit');
 await page.locator('#quoteForm button[type=submit]').click();
 await page.locator('#quoteList').getByText('Cotización para instalación').waitFor();
 await page.locator('[data-quote-action=share]').click();
 await page.locator('#quoteShareDialog').waitFor({state:'visible'});
 const customerUrl=await page.locator('#quoteShareUrl').inputValue();
 await page.locator('#quoteShareClose').click();
 const clientPage=await context.newPage();
 await clientPage.goto(customerUrl);
 await clientPage.locator('#quoteLines').getByText(/Instalación de prueba/).waitFor();
 assert.equal(await clientPage.locator('#quoteDeposit').isVisible(),false);
 await clientPage.locator('#quoteApprove [name=name]').fill('Cliente de prueba');
 await clientPage.locator('#quoteApprove input[type=checkbox]').check();
 await clientPage.getByRole('button',{name:'Aprobar cotización'}).click();
 await clientPage.getByText(/Cotización aprobada el/).waitFor();
 assert.equal(await clientPage.locator('#quoteDeposit').getAttribute('href'),'https://example.com/test-deposit');
 await clientPage.close();
 await page.locator('[data-quote-action=refresh]').click();
 await page.locator('[data-quote-action=convert]').click();
 await page.waitForFunction(async()=>Object.values((await (await import('/local-db.js')).exportWorkspace()).records.invoices).some(invoice=>invoice.quoteId));
 const quoted=await workspace();
 assert.equal(Object.values(quoted.records.invoices).find(invoice=>invoice.quoteId).total,111.5);
 await page.locator('#mCloseDoc').click();
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mCustomerAccess]').click();
 await page.locator('#customerPortalClient').selectOption({label:'Cliente de prueba'});
 await page.locator('#customerPortalLink').click();
 await page.locator('#customerChannelDialog').waitFor({state:'visible'});
 const portalPage=await context.newPage();
 await portalPage.goto(await page.locator('#customerChannelUrl').inputValue());
 await portalPage.getByText('Mini-split sala',{exact:true}).waitFor();
 await portalPage.getByText(/Balance \$25.00/).waitFor();
 const portalPdf=portalPage.waitForEvent('download');
 await portalPage.getByRole('button',{name:'Descargar informe PDF'}).click();
 assert.match((await portalPdf).suggestedFilename(),/^nova-informe-.*\.pdf$/);
 await portalPage.close();
 await page.locator('#customerChannelClose').click();
 await page.locator('#customerIntakeLink').click();
 await page.locator('#customerChannelDialog').waitFor({state:'visible'});
 const intakePage=await context.newPage();
 await intakePage.goto(await page.locator('#customerChannelUrl').inputValue());
 await intakePage.locator('#customerIntake [name=name]').fill('Prospecto de prueba');
 await intakePage.locator('#customerIntake [name=phone]').fill('7875550101');
 await intakePage.locator('#customerIntake [name=address]').fill('Dirección de prueba');
 await intakePage.locator('#customerIntake [name=message]').fill('Quisiera mantenimiento');
 await intakePage.locator('#customerIntake [name=source]').selectOption('Google');
 await intakePage.locator('#customerIntake button').click();
 await intakePage.getByText(/Solicitud recibida/).waitFor();
 await intakePage.close();
 await page.locator('#customerChannelClose').click();
 await page.locator('#customerRefresh').click();
 await page.locator('#customerRequestList').getByText('Prospecto de prueba').waitFor();
 await page.locator('[data-request-status]').selectOption('Contactada');
 await page.waitForFunction(()=>document.querySelector('[data-request-status]').value==='Contactada');
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mTeam]').click();
 await page.locator('#teamInviteForm [name=email]').fill('counter@example.com');
 await page.locator('#teamInviteForm [name=role]').selectOption('accountant');
 await page.locator('#teamInviteForm button[type=submit]').click();
 await page.locator('#teamMembers').getByText('counter@example.com').waitFor();
 const counterPage=await context.newPage();
 await counterPage.goto(base+'team-public.html');
 await counterPage.locator('#teamLogin [name=email]').fill('counter@example.com');
 await counterPage.locator('#teamLogin [name=password]').fill('test-password');
 await counterPage.locator('#teamLogin button').click();
 await counterPage.getByText(/Margen \$61.50/).waitFor();
 const teamCsv=counterPage.waitForEvent('download');
 await counterPage.getByRole('button',{name:'Exportar CSV'}).click();
 assert.match((await teamCsv).suggestedFilename(),/^nova-contable-.*\.csv$/);
 await counterPage.close();
 teamRole='office';
 const officePage=await context.newPage();
 await officePage.goto(base+'team-public.html');
 await officePage.locator('#teamLogin [name=email]').fill('office@example.com');
 await officePage.locator('#teamLogin [name=password]').fill('test-password');
 await officePage.locator('#teamLogin button').click();
 await officePage.getByRole('button',{name:'Editar cita'}).click();
 await officePage.locator('#teamOfficeForm [name=time]').fill('12:30');
 await officePage.getByRole('button',{name:'Guardar cambios'}).click();
 await officePage.locator('#teamView').getByText(/12:30/).waitFor();
 await officePage.getByRole('button',{name:'Editar factura'}).click();
 await officePage.locator('#teamOfficeForm [name=price-0]').fill('115');
 await officePage.locator('#teamOfficeForm [name=notes]').fill('Editada desde oficina');
 await officePage.getByRole('button',{name:'Guardar cambios'}).click();
 await officePage.locator('#teamView').getByText(/\$115.00/).waitFor();
 await officePage.close();
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mStripeReconciliation]').click();
 await page.waitForFunction(()=>document.querySelector('#stripeWebhookUrl').value.includes('nova-stripe-webhook?connection='));
 await page.locator('#stripeReconciliationForm [name=url]').fill('https://buy.stripe.com/test_placeholder');
 await page.locator('#stripeReconciliationForm [name=secret]').fill('webhook-signing-placeholder');
 await page.locator('#stripeReconciliationForm button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#stripeReconciliationStatus').textContent.includes('Configuración de prueba'));
 assert.equal(await page.locator('#stripeReconciliationForm [name=secret]').inputValue(),'');
 await page.locator('nav [data-tab=mMore]').click();
 await page.locator('#mMore [data-tab=mReceivable]').click();
 await page.locator('#mReceivableList [data-invoice-stripe]').first().click();
 await page.locator('#stripeInvoiceForm [name=amount]').fill('25');
 await page.locator('#stripeInvoiceForm button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#stripeInvoiceUrl').value.includes('client_reference_id=invoice-reference'));
 await page.locator('#stripeInvoiceClose').click();

 assert.deepEqual(errors,[]);console.log(engine.name()+': configuración, factura, cobro, trabajo, respaldo y creación offline correctos');
 }finally{disconnected=false;await browser.close();}
}

}finally{server.closeAllConnections();await new Promise(ok=>server.close(ok));}
