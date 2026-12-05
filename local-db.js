import {maintenanceKind,maintenanceReminder,completeMaintenance,maintenanceDate,scheduleEquipmentMaintenance} from './maintenance.js';
import { warehouse, stockAt, adjustStock } from './stock-locations.js';
const KEY='nexus-mobile-local-v1';
const coreCollections=['clients','services','quotes','followups','invoices','payments','assets','contracts'];
const financeCollections=['expenses','suppliers','purchases','purchasePayments','inventory','stockUsage'];
const optionalCollections=[...financeCollections,'fieldReports','catalog','stockLocations','stockMovements','purchaseOrders','auditLog','customerLinks'];
const collections=[...coreCollections,...optionalCollections];
const empty=()=>({schema:1,profile:null,records:Object.fromEntries(collections.map(c=>[c,{}])),sequences:{}});
let opening;const listeners=new Map();
// Cross-tab notifications are only needed in the browser, not in Node unit tests.
const channel=typeof window!=='undefined'&&typeof BroadcastChannel!=='undefined'?new BroadcastChannel(KEY):null;
function database(){return opening??=new Promise((resolve,reject)=>{const r=indexedDB.open(KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function transact(write,fn,bump=true){const d=await database();return new Promise((resolve,reject)=>{const t=d.transaction('data',write?'readwrite':'readonly'),s=t.objectStore('data'),r=s.get('workspace');let result,err;r.onsuccess=()=>{try{const v=r.result||empty();for(const c of optionalCollections)v.records[c]??={};result=fn(v);if(write){if(bump)v.localRevision=(v.localRevision||0)+1;s.put(v,'workspace');}}catch(e){err=e;t.abort();}};t.oncomplete=()=>{resolve(result);if(write&&bump){globalThis.dispatchEvent?.(new Event('nova-local-change'));channel?.postMessage('cloud-change');}};t.onabort=()=>reject(err||t.error||new Error('Operación cancelada'));t.onerror=()=>reject(t.error);});}
const clone=x=>structuredClone(x);
const snapshot=v=>clone({schema:v.schema,profile:v.profile,records:v.records,sequences:v.sequences});
const auditedCollections = new Set(['clients','services','invoices','assets','contracts','fieldReports','purchases','purchaseOrders','inventory','quotes']);
function logChange(workspace, collection, recordId, action) {
 if (!auditedCollections.has(collection)) return;
 workspace.records.auditLog[crypto.randomUUID()] = {
  collection, recordId, action, account:workspace.cloudBinding?.owner || '', at:new Date().toISOString(),
 };
}
function notifyChange(collection) {
 notify(collection);
 if (auditedCollections.has(collection)) notify('auditLog');
}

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
export async function addDoc(ref,data){check(ref.c);const id=crypto.randomUUID();await transact(true,v=>{v.records[ref.c][id]=clone(data);logChange(v,ref.c,id,'Creación');if(ref.c==='inventory'&&Number(data.stock)>0)logStock(v.records,{productId:id,to:warehouse,qty:Number(data.stock),date:maintenanceDate(),type:'Existencia inicial'});if(['services','invoices'].includes(ref.c))maintenanceReminder(v.records,ref.c==='services'?'service':'invoice',id,v.records[ref.c][id],maintenanceDate());if(ref.c==='expenses'&&data.receipt&&new TextEncoder().encode(JSON.stringify(snapshot(v))).length>10000000)throw Error('La base se acerca al límite de almacenamiento. Guarda el gasto sin foto y conserva el recibo aparte.');});notifyChange(ref.c);if(ref.c==='inventory')notify('stockMovements');if(['services','invoices'].includes(ref.c))notify('followups');return {id};}
export async function updateDoc(ref,data){check(ref.c);await transact(true,v=>{if(!Object.hasOwn(v.records[ref.c],ref.id))throw new Error('Registro no encontrado');const old=v.records[ref.c][ref.id];const current=v.records[ref.c][ref.id]={...old,...clone(data)};logChange(v,ref.c,ref.id,'Edición');if(ref.c==='services'&&['Completado','Completada','Facturado'].includes(current.status)&&!['Completado','Completada','Facturado'].includes(old.status)){current.completedAt=current.completedAt||maintenanceDate();maintenanceReminder(v.records,'service',ref.id,current,maintenanceDate());}if(ref.c==='invoices')maintenanceReminder(v.records,'invoice',ref.id,current,maintenanceDate());});notifyChange(ref.c);if(['services','invoices'].includes(ref.c))notify('followups');}
export async function deleteDoc(ref){check(ref.c);await transact(true,v=>{if(!Object.hasOwn(v.records[ref.c],ref.id))return;delete v.records[ref.c][ref.id];logChange(v,ref.c,ref.id,'Eliminación');});notifyChange(ref.c);}
export async function nextInvoiceNumber(_db,_uid,_invoices,date){const year=String(date||new Date().toISOString()).slice(0,4);if(!/^\d{4}$/.test(year))throw new Error('Fecha inválida');return transact(true,v=>{const prefix='FAC-'+year+'-';const max=Object.values(v.records.invoices).reduce((m,x)=>String(x.number||'').startsWith(prefix)?Math.max(m,Number(x.number.slice(prefix.length))||0):m,0);const next=Math.max(max,v.sequences[year]||0)+1;v.sequences[year]=next;return prefix+String(next).padStart(4,'0');});}
function validate(b){if(!b||b.schema!==1||!b.profile||typeof b.profile.businessName!=='string'||!b.profile.businessName.trim()||!b.records||!b.sequences)throw new Error('Respaldo no válido');for(const c of collections){if(optionalCollections.includes(c)&&b.records[c]===undefined)continue;if(!b.records[c]||Array.isArray(b.records[c])||typeof b.records[c]!=='object')throw new Error('Colección inválida: '+c);for(const [id,r] of Object.entries(b.records[c]))if(!/^[\w-]{1,128}$/.test(id)||['__proto__','constructor','prototype'].includes(id)||!r||typeof r!=='object'||Array.isArray(r))throw new Error('Registro inválido');}if(Object.entries(b.sequences).some(([k,n])=>!/^\d{4}$/.test(k)||!Number.isSafeInteger(n)||n<0))throw new Error('Secuencia inválida');if(!Number.isFinite(Number(b.profile.tax))||Number(b.profile.tax)<0||Number(b.profile.tax)>100)throw new Error('IVU inválido');for(const k of ['logo','logoPdf','logoDashboard'])if(b.profile[k]&&!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b.profile[k]))throw new Error('Logo inválido');}
export async function restoreWorkspace(b){validate(b);await transact(true,v=>{v.profile=clone(b.profile);v.records=Object.fromEntries(collections.map(c=>[c,clone(b.records[c]===undefined&&optionalCollections.includes(c)?v.records[c]:b.records[c]||{})]));v.sequences=clone(b.sequences);});for(const c of collections)notify(c);}

export async function createInvoiceWithPayment(invoice){
  const id=crypto.randomUUID();
  await transact(true,v=>{
    if(Object.values(v.records.invoices).some(i=>i.number===invoice.number))throw new Error('Número de factura repetido');
    v.records.invoices[id]=clone(invoice);logChange(v,'invoices',id,'Creación');maintenanceReminder(v.records,'invoice',id,v.records.invoices[id],maintenanceDate());
    if(invoice.status==='Pagada'&&Number(invoice.total)>0){
      const pid=crypto.randomUUID();
      v.records.payments[pid]={invoiceId:id,invoiceNumber:invoice.number,date:invoice.date,method:invoice.paymentMethod||'Móvil',amount:Number(invoice.total),createdAt:serverTimestamp(),note:'Pago registrado al crear factura móvil'};
    }
  });notifyChange('invoices');notify('payments');notify('followups');return {id};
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
  logChange(v,'invoices',id,amount === null ? 'Factura saldada' : 'Cobro registrado');
  Object.assign(inv, { status: appliedCents === balance ? 'Pagada' : 'Parcial', paymentMethod: method, updatedAt: stamp });
  return appliedCents / 100;
 });
 notifyChange('invoices');
 notify('payments');
 return applied;
}

const cents=v=>Math.round(Number(v)*100);
const validMoney=v=>Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=10000000&&Number.isSafeInteger(cents(v));
function stockLocation(records, location = warehouse) {
 if (location !== warehouse && !Object.hasOwn(records.stockLocations, location)) throw Error('Selecciona una ubicación de inventario válida.');
 return location;
}
function validQuantity(value) {
 return Number.isFinite(value) && value >= .001 && value <= 1000000 && Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-7;
}
function logStock(records, movement) {
 records.stockMovements[crypto.randomUUID()] = { ...movement, createdAt: serverTimestamp() };
}
export async function moveStock({ productId, from, to, qty, date, reason }) {
 await transact(true, v => {
  const { records } = v;
  const product = records.inventory[productId];
  if (!product || !from || !to || from === to || !validQuantity(qty) || qty > stockAt(product, from)) {
   throw Error('Revisa el producto, las ubicaciones y la cantidad disponible.');
  }
  stockLocation(records, from);
  stockLocation(records, to);
  adjustStock(product, from, -qty);
  adjustStock(product, to, qty);
  logStock(records, { productId, from, to, qty, date, reason, type: 'Traslado' });
 });
 notify('inventory');
 notify('stockMovements');
}
export async function returnStock(usageId, date, requested, note) {
 const applied = await transact(true, v => {
  const { records } = v;
  const usage = records.stockUsage[usageId];
  const product = usage && records.inventory[usage.productId];
  if (!product || !validQuantity(requested) || requested + Number(usage.returnedQty || 0) > usage.qty + 1e-9) {
   throw Error('La devolución excede la cantidad disponible para devolver.');
  }
  const location = stockLocation(records, usage.location);
  const returned = Math.round((Number(usage.returnedQty || 0) + requested) * 1000) / 1000;
  const cost = Math.round(cents(usage.cost) * returned / usage.qty);
  const returnedCost = (cost - cents(usage.returnedCost || 0)) / 100;
  const previousStock = Number(product.stock || 0);
  const previousValue = previousStock * Number(product.avgCost || 0);
  usage.returnedQty = returned;
  usage.returnedCost = cost / 100;
  adjustStock(product, location, requested);
  product.avgCost = Math.round((previousValue + returnedCost) / product.stock * 10000) / 10000;
  logStock(records, { productId: usage.productId, to: location, qty: requested, date, type: 'Devolución', reason: note, invoiceId: usage.invoiceId });
  return requested;
 });
 notify('inventory');
 notify('stockUsage');
 notify('stockMovements');
 return applied;
}

export async function savePurchaseOrder(input) {
 const id = crypto.randomUUID();
 const number = await transact(true, v => {
  const { records } = v;
  if (!records.suppliers[input.supplierId] || !input.description || !validQuantity(input.qty) || !validMoney(input.unitPrice) || !input.date) {
   throw Error('Revisa el suplidor, la descripción, la cantidad y el costo.');
  }
  const next = Math.max(0, ...Object.values(records.purchaseOrders).map(order => Number(order.number) || 0)) + 1;
  records.purchaseOrders[id] = { ...clone(input), number: next, status: 'Pendiente', createdAt: serverTimestamp() };
  logChange(v,'purchaseOrders',id,'Creación');
  return next;
 });
 notifyChange('purchaseOrders');
 return { id, number };
}

export async function savePurchase(p){
 const id=crypto.randomUUID();
 await transact(true,v=>{
  if(!v.records.suppliers[p.supplierId])throw Error('Selecciona un suplidor válido.');
  const order = p.purchaseOrderId ? v.records.purchaseOrders[p.purchaseOrderId] : null;
  if (p.purchaseOrderId && (!order || order.status !== 'Pendiente' || order.supplierId !== p.supplierId)) {
   throw Error('La orden ya fue recibida o no corresponde al suplidor.');
  }
  if(!validMoney(p.subtotal)||!validMoney(p.tax)||cents(p.subtotal)<=0||!validMoney(p.total)||cents(p.total)!==cents(p.subtotal)+cents(p.tax))throw Error('Importes de compra inválidos.');
  if(p.productId){
   const item=v.records.inventory[p.productId],qty=Number(p.qty);
   if(!item||!validQuantity(qty))throw Error('Producto o cantidad inválidos.');
   if(p.invoiceId)throw Error('Una compra de inventario no puede cargarse directamente a una factura.');
   const stock=Number(item.stock||0),cost=Number(item.avgCost||0);if(stock<0||!Number.isFinite(stock)||!validMoney(cost))throw Error('Inventario inválido.');
   item.avgCost=Math.round(((stock*cost+Number(p.total))/(stock+qty))*10000)/10000;const to = stockLocation(v.records, p.location);
   adjustStock(item, to, qty);
   logStock(v.records, { productId: p.productId, to, qty, date: p.date, type: 'Compra', purchaseId: id });
  }
  if(p.invoiceId&&!v.records.invoices[p.invoiceId])throw Error('Factura no encontrada.');
  v.records.purchases[id]=clone(p);
  logChange(v,'purchases',id,'Creación');
  if (order) Object.assign(order,{ status:'Recibida', purchaseId:id, receivedDate:p.date });
  if (p.original) ensureFieldStorage(v);
  if(p.paid){const pid=crypto.randomUUID();v.records.purchasePayments[pid]={purchaseId:id,date:p.date,amount:p.total,method:p.method||'Otro',createdAt:serverTimestamp()};}
 });for(const c of ['purchases','purchasePayments','inventory','stockMovements','purchaseOrders','auditLog'])notify(c);return {id};
}
export async function payPurchase(id,amount,date,method){
 await transact(true,v=>{const p=v.records.purchases[id];if(!p)throw Error('Compra no encontrada.');const paid=Object.values(v.records.purchasePayments).filter(x=>x.purchaseId===id).reduce((a,x)=>a+cents(x.amount),0);const n=cents(amount);if(!validMoney(amount)||n<=0||n>cents(p.total)-paid)throw Error('El pago supera el balance o no es válido.');v.records.purchasePayments[crypto.randomUUID()]={purchaseId:id,amount:n/100,date,method,createdAt:serverTimestamp()};});notify('purchasePayments');
}
export async function useStock({ productId, invoiceId, qty, date, location = warehouse }) {
 await transact(true, v => {
  const { records } = v;
  const item = records.inventory[productId], invoice = records.invoices[invoiceId];
  stockLocation(records, location);
  if (!item || !invoice || ['Cancelada','Borrador'].includes(invoice.status) || !validQuantity(qty) || qty > stockAt(item, location) || !validMoney(item.avgCost)) {
   throw Error('Factura, cantidad o existencia inválida.');
  }
  const cost = cents(qty * Number(item.avgCost)) / 100;
  const usageId = crypto.randomUUID();
  adjustStock(item, location, -qty);
  records.stockUsage[usageId] = { productId, invoiceId, qty, date, location, cost, productName: item.name, createdAt: serverTimestamp() };
  logStock(records, { productId, invoiceId, usageId, qty, date, from: location, type: 'Consumo' });
 });
 for (const c of ['inventory','stockUsage','stockMovements']) notify(c);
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
  logChange(v,'assets',id,existingId?'Edición':'Creación');
  records.assets[id] = { ...previous, ...clone(input), createdAt: previous?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() };
  ensureFieldStorage(v);
 });
 notifyChange('assets');
 return id;
}

export async function invoiceFromApprovedQuote(id, approved) {
 const invoiceId = crypto.randomUUID();
 const saved = await transact(true, v => {
  const quote = v.records.quotes[id];
  if (!quote?.proposal || quote.invoiceId || !approved?.at || !approved.name || quote.revoked) {
   throw Error('La cotización debe estar aprobada y disponible para facturar.');
  }
  const date = maintenanceDate();
  const prefix = 'FAC-' + date.slice(0, 4) + '-';
  const max = Object.values(v.records.invoices).reduce((n, row) => String(row.number || '').startsWith(prefix)
   ? Math.max(n, Number(row.number.slice(prefix.length)) || 0) : n, 0);
  const year = date.slice(0, 4);
  const next = Math.max(max, v.sequences[year] || 0) + 1;
  v.sequences[year] = next;
  const number = prefix + String(next).padStart(4, '0');
  const { items, total, ivu, subtotal, notes, title, taxPercent } = quote.proposal;
  const timestamp = serverTimestamp();
  const invoice = {
   number, clientId: quote.clientId, clientName: quote.clientName, items, subtotal, ivu, tax:ivu, taxPercent, total,
   notes, serviceTitle:title, date, dueDate:date, status:'Pendiente', invoiceType:'Servicio',
   quoteId:id, createdAt:timestamp, updatedAt:timestamp,
  };
  v.records.invoices[invoiceId] = invoice;
  logChange(v,'invoices',invoiceId,'Conversión de cotización');
  Object.assign(quote, { invoiceId, invoiceNumber:number, approvedAt:approved.at, approvedBy:approved.name, updatedAt:timestamp });
  maintenanceReminder(v.records,'invoice',invoiceId,invoice,date);
  return {...invoice,id:invoiceId};
 });
 for (const c of ['quotes','invoices','followups','auditLog']) notify(c);
 return saved;
}

export async function saveMaintenanceContract(input, existingId = '') {
 const id = existingId || crypto.randomUUID();
 await transact(true, v => {
  const { records } = v;
  if (!records.clients[input.clientId] || !input.name || !input.start || input.end < input.start ||
   !Number.isInteger(input.visits) || input.visits < 1 || input.visits > 120 ||
   !Number.isInteger(input.interval) || input.interval < 1 || input.interval > 120 ||
   !input.assetIds.length || input.assetIds.some(assetId => records.assets[assetId]?.clientId !== input.clientId)) {
   throw Error('Revisa la vigencia, los equipos y las visitas del contrato.');
  }
  const previous = records.contracts[id];
  if (existingId && (!previous || previous.type !== 'maintenance')) throw Error('El contrato ya no está disponible.');
  const covered = Object.values(records.fieldReports).filter(report => report.contractId === id);
  if (covered.some(report => !input.assetIds.includes(report.assetId) || report.date < input.start || report.date > input.end)) {
   throw Error('La vigencia y los equipos deben incluir las visitas ya registradas.');
  }
  logChange(v,'contracts',id,existingId?'Edición':'Creación');
  records.contracts[id] = { ...previous, ...clone(input), type: 'maintenance', createdAt: previous?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() };
 });
 notifyChange('contracts');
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
  if (input.contractId) {
   const contract = records.contracts[input.contractId];
   if (contract?.type !== 'maintenance' || contract.clientId !== asset.clientId || !contract.assetIds.includes(input.assetId) ||
    input.date < contract.start || input.date > contract.end || maintenanceKind(input) !== 'Mantenimiento') {
    throw Error('El contrato no cubre este equipo, fecha o tipo de visita.');
   }
   const visitKey = input.serviceId || input.date;
   const visits = new Set(Object.entries(records.fieldReports)
    .filter(([key, report]) => key !== id && report.contractId === input.contractId)
    .map(([, report]) => report.serviceId || report.date));
   visits.add(visitKey);
   if (visits.size > contract.visits) throw Error('El contrato ya utilizó todas sus visitas incluidas.');
  }
  const { location, address, brand, model, serial, btu, refrigerant } = asset;
  const report = {
   ...clone(input), clientId: asset.clientId, clientName: records.clients[asset.clientId]?.name || previous?.clientName || '',
   equipment: { location, address, brand, model, serial, btu, refrigerant },
   createdAt: previous?.createdAt || serverTimestamp(), updatedAt: serverTimestamp(),
  };
  records.fieldReports[id] = report;
  logChange(v,'fieldReports',id,existingId?'Edición':'Creación');
  scheduleEquipmentMaintenance(records, id, report, asset);
  ensureFieldStorage(v);
 });
 notifyChange('fieldReports');
 notify('followups');
 return id;
}

function ensureFieldStorage(workspace) {
 if (new TextEncoder().encode(JSON.stringify(snapshot(workspace))).length > 10000000) {
  throw Error('La copia sincronizada alcanzó su límite. Reduce o elimina una foto de este formulario y vuelve a guardar.');
 }
}
