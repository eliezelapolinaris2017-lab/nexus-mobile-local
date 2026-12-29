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
for(const engine of [chromium]){
 disconnected=false;networkAttempts=0;
 const browser=await engine.launch({headless:true, executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:900},isMobile:false,hasTouch:false,acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR:',e.message);});page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('BROWSER:',m.type(),m.text());});page.on('dialog',d=>d.type()==='prompt'?d.accept('Efectivo'):d.accept());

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
 
 await page.goto(base);
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await page.locator('#novaLoginPanel [name=email]').fill('test@example.com');
 await page.locator('#novaLoginPanel [name=password]').fill('test-password');
 await page.locator('#novaLoginPanel [data-mode=login]').click();
 await page.locator('#localSetupName').fill('Prueba Desktop HVAC');
 await page.locator('#mobileAuthForm button[type=submit]').click();
 await page.locator('#mobileApp').waitFor({state:'visible'});
 await page.locator('.desktop-sidebar').waitFor({state:'visible'});
 await page.locator('.nova-metric').first().waitFor();
 assert.equal(await page.locator('.desktop-nav [data-tab]').count(),21);
 assert.equal(await page.locator('.desktop-nav [data-tab=mDashboard]').getAttribute('aria-current'),'page');
 assert.equal(await page.locator('.mobile-tabs').isVisible(),false);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 if(process.env.DESKTOP_SCREENSHOT)await page.screenshot({path:process.env.DESKTOP_SCREENSHOT,fullPage:false});
 const open=async id=>{
   const b=page.locator('.desktop-sidebar [data-tab="'+id+'"]');
   await b.click();
   await page.locator('#'+id+'.active').waitFor();
   assert.equal(await page.locator('.mobile-view.active').count(),1);
   await page.waitForFunction(id=>document.querySelector('.desktop-sidebar [data-tab="'+id+'"]').getAttribute('aria-current')==='page',id);
 };
 await open('mClients');
 await page.locator('#mNewClientPanel summary').click();
 await page.locator('#mClientName').fill('Cliente de prueba Desktop');
 await page.locator('#mClientPhone').fill('7875550100');
 await page.locator('#mClientForm button[type=submit]').click();
 await page.locator('#mInvoice.active').waitFor();
 await page.locator('[data-line-field=description]').first().fill('Servicio de prueba Desktop');
 await page.locator('[data-line-field=price]').first().fill('100');
 await page.locator('#mSaveInvoice').click();
 await page.locator('#mDocModal:not(.hidden)').waitFor();
 await page.locator('#mCloseDoc').click();
 const workspace=()=>page.evaluate(async()=>{const m=await import('/local-db.js');return m.exportWorkspace();});
 const before=await workspace();
 assert.equal(Object.keys(before.records.clients).length,1);
 assert.equal(Object.keys(before.records.invoices).length,1);
 await open('mHvac'); 
 await page.locator('#hvacQuery').fill('F0');
 await page.locator('#hvacBrand').selectOption('Gree');
 await page.locator('#hvacResults').getByText('F0',{exact:true}).first().waitFor();
 for(const id of ['mAgenda','mServices','mFollowups','mField','mInvoices','mReceivable','mQuotes','mContracts','mCatalog','mFinance','mStripeReconciliation','mTeam','mCustomerAccess','mHistory','mRecords','mAlerts','mRefrigerants','mSync','mDashboard'])await open(id);
 await page.getByRole('button',{name:'Vista móvil',exact:true}).click();
 assert.equal(await page.locator('.desktop-sidebar').count(),0);
 assert.ok(await page.locator('.mobile-tabs').isVisible());
 const after=await workspace();
 assert.deepEqual(after.records.clients,before.records.clients);
 assert.deepEqual(after.records.invoices,before.records.invoices);
 await page.getByRole('button',{name:'Vista escritorio',exact:true}).click();
 await page.locator('.desktop-sidebar').waitFor();
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>!document.documentElement.classList.contains('nova-desktop'));
 assert.equal(await page.locator('.desktop-sidebar').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 assert.ok(await page.locator('.mobile-tabs').isVisible());
 assert.deepEqual(errors,[]);
 await page.reload();
 await page.locator('#mobileApp').waitFor({state:'visible'});
 assert.equal(await page.locator('.desktop-sidebar').count(),0);
 assert.deepEqual((await workspace()).records.invoices,before.records.invoices);
 console.log('Desktop: navegación, cliente, factura, HVAC, datos compartidos, cambio de vista y recarga móvil correctos.');
 }finally{await browser.close();}
}
}finally{await new Promise(ok=>server.close(ok));}

