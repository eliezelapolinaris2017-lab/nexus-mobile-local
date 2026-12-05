import {maintenanceReminder,completeMaintenance,maintenanceDate,scheduleEquipmentMaintenance} from './maintenance.js';
const KEY='nexus-mobile-local-v1';
const coreCollections=['clients','services','quotes','followups','invoices','payments','assets','contracts'];
const financeCollections=['expenses','suppliers','purchases','purchasePayments','inventory','stockUsage'];
const optionalCollections=[...financeCollections,'fieldReports'];
const collections=[...coreCollections,...optionalCollections];
const empty=()=>({schema:1,profile:null,records:Object.fromEntries(collections.map(c=>[c,{}])),sequences:{}});
let opening;const listeners=new Map();
// Cross-tab notifications are only needed in the browser, not in Node unit tests.
const channel=typeof window!=='undefined'&&typeof BroadcastChannel!=='undefined'?new BroadcastChannel(KEY):null;
function database(){return opening??=new Promise((resolve,reject)=>{const r=indexedDB.open(KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function transact(write,fn,bump=true){const d=await database();return new Promise((resolve,reject)=>{const t=d.transaction('data',write?'readwrite':'readonly'),s=t.objectStore('data'),r=s.get('workspace');let result,err;r.onsuccess=()=>{try{const v=r.result||empty();for(const c of optionalCollections)v.records[c]??={};result=fn(v);if(write){if(bump)v.localRevision=(v.localRevision||0)+1;s.put(v,'workspace');}}catch(e){err=e;t.abort();}};t.oncomplete=()=>{resolve(result);if(write&&bump){globalThis.dispatchEvent?.(new Event('nova-local-change'));channel?.postMessage('cloud-change');}};t.onabort=()=>reject(err||t.error||new Error('Operación cancelada'));t.onerror=()=>reject(t.error);});}
const clone=x=>structuredClone(x);
const snapshot=v=>clone({schema:v.schema,profile:v.profile,records:v.records,sequences:v.sequences});
export const exportWorkspace=()=>transact(false,snapshot);
export const cloudSnapshot=()=>transact(false,v=>({snapshot:snapshot(v),revision:v.localRevision||0,binding:clone(v.cloudBinding||null)}));
export async function acknowledgeCloud(owner,base,version,revision){
 await transact(true,v=>{
   const binding=v.cloudBinding;
   if(binding&&(binding.owner!==owner||binding.version!==base))throw Error('La conexión cambió mientras guardabas. Revisa el estado.');
   if(!binding&&base!==0)throw Error('No hay conexión local asociada.');
   if((v.localRevision||0)<revision)throw Error('Versión local inválida.');
   v.cloudBinding={owner,version,syncedRevision:revision};
 },false);
}
export async function applyCloudSnapshot(data,owner,version,revision){
 validate(data);
 await transact(true,v=>{
   if((v.localRevision||0)!==revision)throw Error('Hay cambios locales recientes. No se reemplazaron.');
   if(v.cloudBinding&&v.cloudBinding.owner!==owner)throw Error('Este dispositivo contiene otra cuenta de NOVA.');
   v.profile=clone(data.profile);v.records=Object.fromEntries(collections.map(c=>[c,clone(data.records[c]||{})]));v.sequences=clone(data.sequences);
   v.localRevision=(v.localRevision||0)+1;v.cloudBinding={owner,version,syncedRevision:v.localRevision};
 },false);
 for(const c of collections)notify(c);
}
export const getProfile=()=>transact(false,v=>clone(v.profile));
export async function saveProfile(p){await transact(true,v=>{v.profile={...v.profile,...clone(p)};});}
export const serverTimestamp=()=>new Date().toISOString();
export const collection=(_db,_users,_uid,c)=>({c});
export const doc=(_db,_users,_uid,c,id)=>({c,id});
function check(c){if(!collections.includes(c))throw new Error('Colección no válida');}
function notify(c){for(const cb of listeners.get(c)||[])cb();channel?.postMessage(c);}
if(channel)channel.onmessage=e=>{if(e.data==='cloud-change'){globalThis.dispatchEvent?.(new Event('nova-local-change'));return;}for(const cb of listeners.get(e.data)||[])cb();};
export function onSnapshot(ref,success,error){check(ref.c);let active=true;const load=()=>transact(false,v=>Object.entries(v.records[ref.c]).map(([id,data])=>({id,data:()=>clone(data)}))).then(docs=>{if(active)success({docs});}).catch(e=>{if(active)error?.(e);});if(!listeners.has(ref.c))listeners.set(ref.c,new Set());listeners.get(ref.c).add(load);load();return()=>{active=false;listeners.get(ref.c)?.delete(load);};}
export async function addDoc(ref,data){check(ref.c);const id=crypto.randomUUID();await transact(true,v=>{v.records[ref.c][id]=clone(data);if(['services','invoices'].includes(ref.c))maintenanceReminder(v.records,ref.c==='services'?'service':'invoice',id,v.records[ref.c][id],maintenanceDate());if(ref.c==='expenses'&&data.receipt&&new TextEncoder().encode(JSON.stringify(snapshot(v))).length>10000000)throw Error('La base se acerca al límite de almacenamiento. Guarda el gasto sin foto y conserva el recibo aparte.');});notify(ref.c);if(['services','invoices'].includes(ref.c))notify('followups');return {id};}
export async function updateDoc(ref,data){check(ref.c);await transact(true,v=>{if(!Object.hasOwn(v.records[ref.c],ref.id))throw new Error('Registro no encontrado');const old=v.records[ref.c][ref.id];const current=v.records[ref.c][ref.id]={...old,...clone(data)};if(ref.c==='services'&&['Completado','Completada','Facturado'].includes(current.status)&&!['Completado','Completada','Facturado'].includes(old.status)){current.completedAt=current.completedAt||maintenanceDate();maintenanceReminder(v.records,'service',ref.id,current,maintenanceDate());}if(ref.c==='invoices')maintenanceReminder(v.records,'invoice',ref.id,current,maintenanceDate());});notify(ref.c);if(['services','invoices'].includes(ref.c))notify('followups');}
export async function deleteDoc(ref){check(ref.c);await transact(true,v=>{delete v.records[ref.c][ref.id];});notify(ref.c);}
export async function nextInvoiceNumber(_db,_uid,_invoices,date){const year=String(date||new Date().toISOString()).slice(0,4);if(!/^\d{4}$/.test(year))throw new Error('Fecha inválida');return transact(true,v=>{const prefix='FAC-'+year+'-';const max=Object.values(v.records.invoices).reduce((m,x)=>String(x.number||'').startsWith(prefix)?Math.max(m,Number(x.number.slice(prefix.length))||0):m,0);const next=Math.max(max,v.sequences[year]||0)+1;v.sequences[year]=next;return prefix+String(next).padStart(4,'0');});}
function validate(b){if(!b||b.schema!==1||!b.profile||typeof b.profile.businessName!=='string'||!b.profile.businessName.trim()||!b.records||!b.sequences)throw new Error('Respaldo no válido');for(const c of collections){if(optionalCollections.includes(c)&&b.records[c]===undefined)continue;if(!b.records[c]||Array.isArray(b.records[c])||typeof b.records[c]!=='object')throw new Error('Colección inválida: '+c);for(const [id,r] of Object.entries(b.records[c]))if(!/^[\w-]{1,128}$/.test(id)||['__proto__','constructor','prototype'].includes(id)||!r||typeof r!=='object'||Array.isArray(r))throw new Error('Registro inválido');}if(Object.entries(b.sequences).some(([k,n])=>!/^\d{4}$/.test(k)||!Number.isSafeInteger(n)||n<0))throw new Error('Secuencia inválida');if(!Number.isFinite(Number(b.profile.tax))||Number(b.profile.tax)<0||Number(b.profile.tax)>100)throw new Error('IVU inválido');for(const k of ['logo','logoPdf','logoDashboard'])if(b.profile[k]&&!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b.profile[k]))throw new Error('Logo inválido');}
export async function restoreWorkspace(b){validate(b);await transact(true,v=>{v.profile=clone(b.profile);v.records=Object.fromEntries(collections.map(c=>[c,clone(b.records[c]===undefined&&optionalCollections.includes(c)?v.records[c]:b.records[c]||{})]));v.sequences=clone(b.sequences);});for(const c of collections)notify(c);}

export async function createInvoiceWithPayment(invoice){
  const id=crypto.randomUUID();
  await transact(true,v=>{
    if(Object.values(v.records.invoices).some(i=>i.number===invoice.number))throw new Error('Número de factura repetido');
    v.records.invoices[id]=clone(invoice);maintenanceReminder(v.records,'invoice',id,v.records.invoices[id],maintenanceDate());
    if(invoice.status==='Pagada'&&Number(invoice.total)>0){
      const pid=crypto.randomUUID();
      v.records.payments[pid]={invoiceId:id,invoiceNumber:invoice.number,date:invoice.date,method:invoice.paymentMethod||'Móvil',amount:Number(invoice.total),createdAt:serverTimestamp(),note:'Pago registrado al crear factura móvil'};
    }
  });notify('invoices');notify('payments');notify('followups');return {id};
}
export function settleInvoice(id, date, method) {
 return recordInvoicePayment(id, { date, method, amount: null });
}

export async function recordInvoicePayment(id, { date, method, amount, note = '' }) {
 const applied = await transact(true, v => {
  const inv = v.records.invoices[id];
  if (!inv || ['Cancelada', 'Borrador'].includes(inv.status)) throw Error('Factura no disponible para cobro.');
  const parsedDate = new Date(date + 'T12:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date || date > maintenanceDate()) throw Error('Selecciona una fecha de cobro válida.');
  if (!method.trim()) throw Error('Selecciona un método de pago.');
  const alreadyPaid = Object.values(v.records.payments)
   .filter(payment => payment.invoiceId === id)
   .reduce((sum, payment) => sum + cents(payment.amount), 0);
  const balance = cents(inv.total) - alreadyPaid;
  if (amount === null && balance <= 0) return 0;
  const appliedCents = amount === null ? balance : cents(amount);
  if ((amount !== null && !validMoney(amount)) || appliedCents <= 0 || appliedCents > balance) {
   throw Error('El importe debe ser mayor que cero y no puede exceder el balance.');
  }
  const stamp = serverTimestamp();
  v.records.payments[crypto.randomUUID()] = {
   invoiceId: id, invoiceNumber: inv.number, date, method, amount: appliedCents / 100,
   note, createdAt: stamp,
  };
  Object.assign(inv, { status: appliedCents === balance ? 'Pagada' : 'Parcial', paymentMethod: method, updatedAt: stamp });
  return appliedCents / 100;
 });
 notify('invoices');
 notify('payments');
 return applied;
}

const cents=v=>Math.round(Number(v)*100);
const validMoney=v=>Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=10000000&&Number.isSafeInteger(cents(v));
export async function savePurchase(p){
 const id=crypto.randomUUID();
 await transact(true,v=>{
  if(!v.records.suppliers[p.supplierId])throw Error('Selecciona un suplidor válido.');
  if(!validMoney(p.subtotal)||!validMoney(p.tax)||cents(p.subtotal)<=0||!validMoney(p.total)||cents(p.total)!==cents(p.subtotal)+cents(p.tax))throw Error('Importes de compra inválidos.');
  if(p.productId){
   const item=v.records.inventory[p.productId],qty=Number(p.qty);
   if(!item||!Number.isFinite(qty)||qty<=0||qty>1000000)throw Error('Producto o cantidad inválidos.');
   if(p.invoiceId)throw Error('Una compra de inventario no puede cargarse directamente a una factura.');
   const stock=Number(item.stock||0),cost=Number(item.avgCost||0);if(stock<0||!Number.isFinite(stock)||!validMoney(cost))throw Error('Inventario inválido.');
   item.avgCost=Math.round(((stock*cost+Number(p.total))/(stock+qty))*10000)/10000;item.stock=Math.round((stock+qty)*1000)/1000;
  }
  if(p.invoiceId&&!v.records.invoices[p.invoiceId])throw Error('Factura no encontrada.');
  v.records.purchases[id]=clone(p);
  if(p.paid){const pid=crypto.randomUUID();v.records.purchasePayments[pid]={purchaseId:id,date:p.date,amount:p.total,method:p.method||'Otro',createdAt:serverTimestamp()};}
 });for(const c of ['purchases','purchasePayments','inventory'])notify(c);return {id};
}
export async function payPurchase(id,amount,date,method){
 await transact(true,v=>{const p=v.records.purchases[id];if(!p)throw Error('Compra no encontrada.');const paid=Object.values(v.records.purchasePayments).filter(x=>x.purchaseId===id).reduce((a,x)=>a+cents(x.amount),0);const n=cents(amount);if(!validMoney(amount)||n<=0||n>cents(p.total)-paid)throw Error('El pago supera el balance o no es válido.');v.records.purchasePayments[crypto.randomUUID()]={purchaseId:id,amount:n/100,date,method,createdAt:serverTimestamp()};});notify('purchasePayments');
}
export async function useStock({productId,invoiceId,qty,date}){
 await transact(true,v=>{const item=v.records.inventory[productId],inv=v.records.invoices[invoiceId];qty=Number(qty);if(!item||!inv||['Cancelada','Borrador'].includes(inv.status)||!Number.isFinite(qty)||qty<=0||qty>Number(item.stock)||!validMoney(item.avgCost))throw Error('Factura, cantidad o existencia inválida.');
 const cost=cents(qty*Number(item.avgCost))/100;item.stock=Math.round((Number(item.stock)-qty)*1000)/1000;v.records.stockUsage[crypto.randomUUID()]={productId,invoiceId,qty,date,cost,productName:item.name,createdAt:serverTimestamp()};
 });notify('inventory');notify('stockUsage');
}

export async function finishMaintenanceFollowup(id,day){const changed=await transact(true,v=>completeMaintenance(v.records,id,day));if(changed)notify('followups');return changed;}

export async function saveEquipment(input, existingId = '') {
 const id = existingId || crypto.randomUUID();
 await transact(true, v => {
  const { records } = v;
  const previous = records.assets[id];
  if ((existingId && !previous) || !Object.hasOwn(records.clients, input.clientId)) throw Error('El cliente o el equipo ya no está disponible.');
  if (previous && previous.clientId !== input.clientId && Object.values(records.fieldReports).some(report => report.assetId === id)) {
   throw Error('El equipo tiene informes asociados. Conserva el cliente de ese expediente.');
  }
  records.assets[id] = { ...previous, ...clone(input), createdAt: previous?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() };
  ensureFieldStorage(v);
 });
 notify('assets');
 return id;
}

export async function saveFieldReport(input, existingId = '') {
 const id = existingId || crypto.randomUUID();
 await transact(true, v => {
  const { records } = v;
  const previous = records.fieldReports[id];
  if (existingId && !previous) throw Error('El informe ya no está disponible.');
  const asset = records.assets[input.assetId];
  if (!asset) throw Error('Selecciona un equipo válido.');
  const work = input.serviceId ? records.services[input.serviceId] : null;
  if (input.serviceId && (!work || work.clientId !== asset.clientId)) throw Error('El trabajo y el equipo deben pertenecer al mismo cliente.');
  if (work && Object.entries(records.fieldReports).some(([key, report]) => key !== id && report.serviceId === input.serviceId && report.assetId === input.assetId)) {
   throw Error('Ya hay un informe de este equipo para el trabajo. Ábrelo desde el expediente.');
  }
  const { location, address, brand, model, serial, btu, refrigerant } = asset;
  const report = {
   ...clone(input), clientId: asset.clientId, clientName: records.clients[asset.clientId]?.name || previous?.clientName || '',
   equipment: { location, address, brand, model, serial, btu, refrigerant },
   createdAt: previous?.createdAt || serverTimestamp(), updatedAt: serverTimestamp(),
  };
  records.fieldReports[id] = report;
  scheduleEquipmentMaintenance(records, id, report, asset);
  ensureFieldStorage(v);
 });
 notify('fieldReports');
 notify('followups');
 return id;
}

function ensureFieldStorage(workspace) {
 if (new TextEncoder().encode(JSON.stringify(snapshot(workspace))).length > 10000000) {
  throw Error('La copia sincronizada alcanzó su límite. Reduce o elimina una foto de este formulario y vuelve a guardar.');
 }
}
