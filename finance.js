import {savePurchase,payPurchase,useStock,moveStock,returnStock,savePurchaseOrder} from './local-db.js';
import { warehouse, stockAt } from './stock-locations.js';
const C=x=>Number.isFinite(Number(x))?Math.round(Number(x)*100):0;
const decimal=x=>x/100;
const sum=(xs,fn)=>xs.reduce((a,x)=>a+fn(x),0);
const dateKey=x=>String(x||'').slice(0,10);
const active=i=>!['Cancelada','Borrador'].includes(i.status);
export function financialSummary(s,from,to){
 const within=x=>dateKey(x)>=from&&dateKey(x)<=to;
 const invoices=new Map(s.invoices.map(i=>[i.id,i])), paid=new Map(), movements=[];
 let gross=0,tax=0,unknown=0;
 // Allocate tax by cumulative payment, not invoice month; cap at invoiced tax.
 const payments=[...s.payments].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.createdAt||'').localeCompare(String(b.createdAt||''))||String(a.id||'').localeCompare(String(b.id||'')));
 for(const p of payments){const n=C(p.amount),i=invoices.get(p.invoiceId),before=paid.get(p.invoiceId)||0,after=before+n;paid.set(p.invoiceId,after);let allocated=0,unclassified=0;const total=C(i?.total),t=C(i?.ivu??i?.tax);
  if(i&&active(i)&&total>0&&t>=0&&t<=total&&Number.isFinite(Number(i.ivu??i.tax))&&n>=0){const share=x=>Math.round(Math.min(total,Math.max(0,x))*t/total);allocated=share(after)-share(before);unclassified=Math.max(0,n-Math.max(0,total-before));}
  else unclassified=n;
  if(within(p.date)){gross+=n;tax+=allocated;unknown+=unclassified;movements.push({date:p.date,title:'Cobro '+(i?.number||p.invoiceNumber||''),amount:n,type:'Ingreso'});}
 }
 const expenses=s.expenses.filter(e=>within(e.date)&&e.status!=='Anulado'),expensesPaid=sum(expenses,e=>C(e.amount));
 const purchasePayments=s.purchasePayments.filter(p=>within(p.date)),purchasesPaid=sum(purchasePayments,p=>C(p.amount));
 for(const e of expenses)movements.push({date:e.date,title:e.description,amount:-C(e.amount),type:'Gasto'});
 for(const p of purchasePayments){const purchase=s.purchases.find(x=>x.id===p.purchaseId);movements.push({date:p.date,title:'Compra '+(purchase?.description||''),amount:-C(p.amount),type:'Pago suplidor'});}
 const periodInvoices=s.invoices.filter(i=>active(i)&&within(i.date));
 const receivable=sum(s.invoices.filter(active),i=>Math.max(0,C(i.total)-(paid.get(i.id)||0)));
 const supplierBalance=sum(s.purchases,p=>Math.max(0,C(p.total)-sum(s.purchasePayments.filter(z=>z.purchaseId===p.id),z=>C(z.amount))));
 const billed=sum(periodInvoices,i=>C(i.total)),billedTax=sum(periodInvoices,i=>C(i.ivu??i.tax));
 const netRevenue=gross-tax-unknown,netCash=gross-expensesPaid-purchasesPaid;
 return {gross:decimal(gross),tax:decimal(tax),unknown:decimal(unknown),income:decimal(netRevenue),expenses:decimal(expensesPaid),purchasePayments:decimal(purchasesPaid),outflow:decimal(expensesPaid+purchasesPaid),netCash:decimal(netCash),operatingCash:decimal(netRevenue-expensesPaid-purchasesPaid),receivable:decimal(receivable),supplierBalance:decimal(supplierBalance),billed:decimal(billed),billedTax:decimal(billedTax),movements:movements.sort((a,b)=>b.date.localeCompare(a.date))};
}
export function invoiceMargin(i,s){const revenue=C(i.total)-C(i.ivu??i.tax),expenses=sum(s.expenses.filter(e=>e.invoiceId===i.id&&e.status!=='Anulado'),e=>C(e.amount)),purchases=sum(s.purchases.filter(p=>p.invoiceId===i.id&&!p.productId),p=>C(p.total)),stock=sum(s.stockUsage.filter(u=>u.invoiceId===i.id),u=>C(u.cost)-C(u.returnedCost)),cost=expenses+purchases+stock;return {revenue:decimal(revenue),cost:decimal(cost),margin:decimal(revenue-cost),percent:revenue>0?Math.round((revenue-cost)/revenue*1000)/10:null,hasCost:cost>0};}
export function createFinance({$,state,today,money,esc,colRef,docRef,addDoc,updateDoc,showMobileNotice}){
 let mode='month',busy=false,receiptData='',receiptSeq=0;
 const form=$('finExpenseForm'),purchaseForm=$('finPurchaseForm');
 const orderForm=$('finOrderForm');
 const purchaseFile=$('finPurchaseOriginal');
 const locations=()=>[{id:warehouse,name:'Almacén principal'}, ...state.stockLocations];
 const locationName=id=>locations().find(location=>location.id===id)?.name||'Almacén principal';
 const stockLabel=product=>product.name+' · '+product.stock+' disponibles';
 const resetDate=f=>{f.reset();for(const el of f.querySelectorAll('input[type=date]'))el.value=today();};
 const dateRange=()=>{const end=today(),d=new Date(end+'T12:00:00');if(mode==='week'){d.setDate(d.getDate()-((d.getDay()+6)%7));return [d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),end];}return [mode==='year'?end.slice(0,4)+'-01-01':end.slice(0,7)+'-01',end];};
 const opts=(id,items,label,desc)=>{const el=$(id),value=el.value;el.replaceChildren(new Option(label,''),...items.map(x=>new Option(desc(x),x.id)));if([...el.options].some(o=>o.value===value))el.value=value;};
 const card=(title,subtitle,value,actions='')=>'<article class="row-card"><div class="top"><div><h4>'+esc(title)+'</h4><p>'+esc(subtitle)+'</p></div><b>'+esc(value)+'</b></div>'+(actions?'<div class="actions">'+actions+'</div>':'')+'</article>';
 const list=(id,rows)=>{$(id).innerHTML=rows.length?rows.join(''):'<div class="empty">No hay registros.</div>';};
 function render(){
  if(!state.profile)return;
  const [from,to]=dateRange(),s=financialSummary(state,from,to),activeInvoices=state.invoices.filter(active);
  $('finRange').textContent=from+' — '+to;$('finProfit').textContent=money(s.operatingCash);
  $('finMetrics').innerHTML=[['Cobrado',s.gross],['IVU estimado del cobro',s.tax],['Ingresos sin IVU',s.income],['Gastos pagados',s.expenses],['Compras pagadas',s.purchasePayments],['Flujo de caja real',s.netCash],['Por cobrar (total)',s.receivable],['Por pagar (total)',s.supplierBalance]].map(([t,n])=>'<div class="fin-metric"><small>'+esc(t)+'</small><b>'+esc(money(n))+'</b></div>').join('');
  $('finWarning').textContent=s.unknown?'Cobros sin clasificación fiscal: '+money(s.unknown)+'. Excluidos del excedente hasta reconciliarlos.':'El excedente operativo es una estimación de caja, no utilidad contable ni declaración de IVU.';
  const base=Math.max(s.gross,s.outflow,1);$('finChart').innerHTML=[['Entradas',s.gross],['Salidas',s.outflow]].map(([label,n])=>'<div class="fin-chart-row"><span>'+label+'</span><div><i style="width:'+Math.max(0,Math.min(100,n/base*100))+'%"></i></div><b>'+esc(money(n))+'</b></div>').join('');
  const invLabel=i=>(i.number||'Factura')+' · '+(i.clientName||'Cliente');
  for(const id of ['finExpenseInvoice','finPurchaseInvoice','finUsageInvoice'])opts(id,activeInvoices,'Sin vincular',invLabel);
  for (const id of ['finPurchaseSupplier','finOrderSupplier']) opts(id,state.suppliers,'Seleccionar suplidor',x=>x.name);
  opts('finPurchaseOrder',state.purchaseOrders.filter(order=>order.status==='Pendiente'),'Compra sin orden',order=>'OC '+order.number+' · '+order.description);
  list('finOrdersList',state.purchaseOrders.slice().sort((a,b)=>b.number-a.number).map(order=>{
   const action=order.status==='Pendiente'?'<button type="button" data-fin-order-receive="'+esc(order.id)+'">Registrar recepción</button>':'';
   return card('OC '+order.number+' · '+order.description,order.date+' · '+order.status,money(order.qty*order.unitPrice),
    '<button type="button" data-fin-order-pdf="'+esc(order.id)+'">PDF de orden</button>'+action);
  }));
  opts('finPurchaseProduct',state.inventory,'Compra directa / gasto',x=>x.name);
  for (const id of ['finUsageProduct','finTransferProduct']) opts(id,state.inventory,'Seleccionar producto',stockLabel);
  for (const id of ['finPurchaseLocation','finUsageLocation','finTransferFrom','finTransferTo']) {
   const field=$(id);
   const previous=field.value;
   field.replaceChildren(...locations().map(({id,name})=>new Option(name,id)));
   if (previous) field.value=previous;
  }
  const returnable=state.stockUsage.filter(entry=>entry.qty-Number(entry.returnedQty||0)>0);
  opts('finReturnUsage',returnable,'Seleccionar salida',entry=>[entry.date,entry.productName,invLabel(state.invoices.find(i=>i.id===entry.invoiceId)||{}),Number((entry.qty-Number(entry.returnedQty||0)).toFixed(3))+' disponibles'].join(' · '));
  list('finExpenseList',state.expenses.filter(e=>e.status!=='Anulado').slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=>card(e.description,e.category+' · '+e.date,money(e.amount),(e.receipt?'<button type="button" data-fin-receipt="'+esc(e.id)+'">Recibo</button>':'')+'<button type="button" data-fin-void="'+esc(e.id)+'">Anular</button>')));
  list('finSupplierList',state.suppliers.map(c=>card(c.name,c.phone||c.email||'Suplidor',money(sum(state.purchases.filter(p=>p.supplierId===c.id),p=>Math.max(0,C(p.total)-sum(state.purchasePayments.filter(z=>z.purchaseId===p.id),z=>C(z.amount))))/100))));
  list('finPurchaseList',state.purchases.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p=>{const bal=Math.max(0,C(p.total)-sum(state.purchasePayments.filter(x=>x.purchaseId===p.id),x=>C(x.amount)))/100;return card(p.description,(state.suppliers.find(x=>x.id===p.supplierId)?.name||'Suplidor')+' · '+p.date+' · Total '+money(p.total),bal>0?'Debe '+money(bal):'Pagada',(bal>0?'<button type="button" data-fin-pay="'+esc(p.id)+'">Registrar pago</button>':'')+
    (p.original?'<button type="button" data-fin-purchase-original="'+esc(p.id)+'">Factura original</button>':''));
  }));
  list('finStockList',state.inventory.map(p=>{
   const balance=locations().map(location=>[location.name,stockAt(p,location.id)]).filter(([,qty])=>qty>0).map(([name,qty])=>name+' '+qty).join(' · ');
   const low=p.minimum!==undefined&&Number(p.stock)<=Number(p.minimum);
   return card(p.name,[p.sku,balance,'Costo '+money(p.avgCost),'Venta '+money(p.price),low?'Reponer (mín. '+p.minimum+')':''].filter(Boolean).join(' · '),p.stock+' disponibles',
    '<button type="button" data-fin-stock-edit="'+esc(p.id)+'">Editar producto</button>');
  }));
  const movementLabel=entry=>[entry.date,entry.from&&locationName(entry.from),entry.to&&locationName(entry.to),entry.reason].filter(Boolean).join(' · ');
  list('finMovementList',state.stockMovements.slice().sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt).localeCompare(a.createdAt)).map(entry=>
   card(entry.type+' · '+(state.inventory.find(p=>p.id===entry.productId)?.name||'Producto'),movementLabel(entry),String(entry.qty))));
  list('finMarginList',activeInvoices.filter(i=>i.date>=from&&i.date<=to).map(i=>{const m=invoiceMargin(i,state);return card(i.number||'Factura',(i.clientName||'Cliente')+' · Costo documentado '+money(m.cost),m.hasCost?money(m.margin)+' ('+(m.percent??0)+'%)':'Sin costo registrado');}));
  list('finCashList',s.movements.map(m=>card(m.title,m.date+' · '+m.type,money(m.amount/100))));
 }
 async function perform(fn,button){if(busy)return;busy=true;if(button)button.disabled=true;try{await fn();showMobileNotice('Registro guardado','ok');}catch(e){showMobileNotice(e.message||'No se pudo guardar','danger');}finally{busy=false;if(button)button.disabled=false;}}
 for(const f of [form,purchaseForm,orderForm,$('finUsageForm'),$('finTransferForm'),$('finReturnForm')])resetDate(f);
 $('finReceipt').addEventListener('change',async e=>{const seq=++receiptSeq;receiptData='';$('finReceiptStatus').textContent='';const file=e.target.files[0];if(!file)return;try{if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>15000000)throw Error('Selecciona una foto JPG, PNG o WebP de hasta 15 MB.');const img=new Image(),url=URL.createObjectURL(file);try{await new Promise((ok,bad)=>{img.onload=ok;img.onerror=bad;img.src=url;});const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.65);if(data.length>250000)throw Error('Foto demasiado grande. Toma una foto más pequeña.');if(seq===receiptSeq){receiptData=data;$('finReceiptStatus').textContent='Recibo preparado.';}}finally{URL.revokeObjectURL(url);}}catch(err){if(seq===receiptSeq){e.target.value='';$('finReceiptStatus').textContent=err.message||'No se pudo leer la foto.';}}});
 form.onsubmit=e=>{e.preventDefault();perform(async()=>{const amount=Number($('finExpenseAmount').value),description=$('finExpenseDescription').value.trim(),date=$('finExpenseDate').value;if(!description||!date||amount<=0||amount>10000000||!Number.isFinite(amount))throw Error('Revisa descripción, fecha e importe.');if($('finReceipt').files.length&&!receiptData)throw Error('Termina de preparar el recibo.');await addDoc(colRef('expenses'),{description,amount:decimal(C(amount)),date,category:$('finExpenseCategory').value,invoiceId:$('finExpenseInvoice').value,method:$('finExpenseMethod').value,receipt:receiptData,status:'Pagado',createdAt:new Date().toISOString()});receiptSeq++;receiptData='';resetDate(form);$('finReceiptStatus').textContent='';},e.submitter);};
 $('finSupplierForm').onsubmit=e=>{e.preventDefault();perform(async()=>{const name=$('finSupplierName').value.trim();if(!name)throw Error('Escribe el nombre.');await addDoc(colRef('suppliers'),{name,phone:$('finSupplierPhone').value.trim(),email:$('finSupplierEmail').value.trim(),createdAt:new Date().toISOString()});e.target.reset();},e.submitter);};
 $('finStockForm').onsubmit=e=>{e.preventDefault();perform(async()=>{const name=$('finStockName').value.trim(),stock=Number($('finStockQty').value),avgCost=Number($('finStockCost').value),price=Number($('finStockPrice').value);if(!name||![stock,avgCost,price].every(x=>Number.isFinite(x)&&x>=0))throw Error('Revisa los datos del producto.');await addDoc(colRef('inventory'),{name,sku:$('finStockSku').value.trim(),stock,avgCost,price,minimum:Number($('finStockMinimum').value),createdAt:new Date().toISOString()});e.target.reset();},e.submitter);};
 purchaseForm.onsubmit=e=>{e.preventDefault();perform(async()=>{const subtotal=decimal(C($('finPurchaseAmount').value)),tax=decimal(C($('finPurchaseTax').value)),description=$('finPurchaseDescription').value.trim(),supplierId=$('finPurchaseSupplier').value,date=$('finPurchaseDate').value,productId=$('finPurchaseProduct').value;if(!description||!supplierId||!date||subtotal<=0||tax<0)throw Error('Revisa los campos de compra.');const original=purchaseFile.files[0]?await readPurchaseFile(purchaseFile.files[0]):null;await savePurchase({description,supplierId,date,original,purchaseOrderId:$('finPurchaseOrder').value,location:$('finPurchaseLocation').value,subtotal,tax,total:decimal(C(subtotal)+C(tax)),productId,qty:Number($('finPurchaseQty').value),invoiceId:$('finPurchaseInvoice').value,paid:$('finPurchasePaid').checked,method:$('finPurchaseMethod').value,createdAt:new Date().toISOString()});resetDate(purchaseForm);togglePurchase();},e.submitter);};
 orderForm.onsubmit=e=>{e.preventDefault();perform(async()=>{
  await savePurchaseOrder({supplierId:$('finOrderSupplier').value,description:$('finOrderDescription').value.trim(),date:$('finOrderDate').value,
   qty:Number($('finOrderQty').value),unitPrice:Number($('finOrderPrice').value),note:$('finOrderNote').value.trim()});
  resetDate(orderForm);
 },e.submitter);};
 function fillOrder(id) {
  const order=state.purchaseOrders.find(row=>row.id===id&&row.status==='Pendiente');
  if(!order)return;
  $('finPurchaseOrder').value=id;
  $('finPurchaseSupplier').value=order.supplierId;
  $('finPurchaseDescription').value=order.description;
  $('finPurchaseAmount').value=decimal(C(order.qty*order.unitPrice)).toFixed(2);
  $('finPurchaseQty').value=order.qty;
 }
 $('finPurchaseOrder').onchange=event=>fillOrder(event.target.value);
 function readPurchaseFile(file) {
  if (!['application/pdf','image/jpeg','image/png'].includes(file.type) || file.size > 1048576) throw Error('Elige PDF, JPG o PNG de hasta 1 MB.');
  return new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve({name:file.name.slice(0,130),data:reader.result});
   reader.onerror=()=>reject(Error('No se pudo abrir el archivo.'));
   reader.readAsDataURL(file);
  });
 }
 function orderPdf(order) {
  const PDF=window.jspdf?.jsPDF;
  if (!PDF) throw Error('No se encuentra el generador PDF.');
  const pdf=new PDF({unit:'pt',format:'letter'});
  const profile=state.profile||{},supplier=state.suppliers.find(row=>row.id===order.supplierId)||{};
  let y=50;
  const logo=profile.logoPdf||profile.logo;
  if (logo) try {
   const image=pdf.getImageProperties(logo),scale=Math.min(62/image.width,50/image.height);
   pdf.addImage(logo,image.fileType,42,y,image.width*scale,image.height*scale);y+=58;
  } catch { /* Continue with the company name. */ }
  function write(value,size=11,bold=false) {
   pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);
   for (const line of pdf.splitTextToSize(String(value),526)) { y+=size+5;pdf.text(line,42,y); }
  }
  write(profile.businessName||'Nova Cloud',18,true);
  write('Orden de compra #'+order.number,23,true);
  write('Fecha: '+order.date);
  write('Suplidor: '+(supplier.name||'Suplidor'));
  for (const contact of [supplier.phone,supplier.email]) if (contact) write(contact);
  y+=16;write(order.description,14,true);
  write(order.qty+' × '+money(order.unitPrice)+' por unidad');
  write('Subtotal sin IVU: '+money(order.qty*order.unitPrice),14,true);
  if(order.note){y+=14;write('Notas',13,true);write(order.note);}
  pdf.save('orden-de-compra-'+order.number+'.pdf');
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-fin-order-receive],[data-fin-order-pdf],[data-fin-purchase-original]');
  if(!button)return;
  const {finOrderReceive,finOrderPdf,finPurchaseOriginal}=button.dataset;
  if(finOrderReceive){fillOrder(finOrderReceive);purchaseForm.closest('details').open=true;$('finPurchaseDate').focus();}
  if(finOrderPdf)try{const order=state.purchaseOrders.find(row=>row.id===finOrderPdf);if(order)orderPdf(order);}catch(error){showMobileNotice(error.message,'danger');}
  if(finPurchaseOriginal){
   const file=state.purchases.find(row=>row.id===finPurchaseOriginal)?.original;
   if(!file||!/^data:(application\/pdf|image\/(jpeg|png));base64,[A-Za-z0-9+/=]+$/.test(file.data))return;
   const link=document.createElement('a');link.href=file.data;link.download=file.name||'factura-suplidor';link.click();
  }
 });
 function togglePurchase(){const stock=!!$('finPurchaseProduct').value;$('finPurchaseQtyWrap').hidden=!stock;$('finPurchaseLocationWrap').hidden=!stock;$('finPurchaseQty').required=stock;$('finPurchaseInvoice').disabled=stock;if(stock)$('finPurchaseInvoice').value='';}
 $('finPurchaseProduct').onchange=togglePurchase;togglePurchase();
 $('finUsageForm').onsubmit=e=>{e.preventDefault();perform(async()=>{await useStock({productId:$('finUsageProduct').value,invoiceId:$('finUsageInvoice').value,location:$('finUsageLocation').value,qty:Number($('finUsageQty').value),date:$('finUsageDate').value});resetDate(e.target);},e.submitter);};
 $('finLocationForm').onsubmit=e=>{e.preventDefault();perform(async()=>{
  const name=$('finLocationName').value.trim();
  if(!name||locations().some(row=>row.name.toLowerCase()===name.toLowerCase()))throw Error('Escribe un nombre de ubicación que no esté registrado.');
  await addDoc(colRef('stockLocations'),{name});e.target.reset();
 },e.submitter);};
 $('finTransferForm').onsubmit=e=>{e.preventDefault();perform(async()=>{
  await moveStock({productId:$('finTransferProduct').value,from:$('finTransferFrom').value,to:$('finTransferTo').value,qty:Number($('finTransferQty').value),date:$('finTransferDate').value,reason:$('finTransferNote').value.trim()});resetDate(e.target);
 },e.submitter);};
 $('finReturnForm').onsubmit=e=>{e.preventDefault();perform(async()=>{
  await returnStock($('finReturnUsage').value,$('finReturnDate').value,Number($('finReturnQty').value),$('finReturnNote').value.trim());resetDate(e.target);
 },e.submitter);};
 const stockEditor=$('finStockEditForm');
 stockEditor.onsubmit=e=>{e.preventDefault();perform(async()=>{
  const values=new FormData(stockEditor),name=values.get('name').trim();
  if(!name)throw Error('Escribe el nombre del producto.');
  await updateDoc(docRef('inventory',values.get('id')),{name,sku:values.get('sku').trim(),price:Number(values.get('price')),minimum:Number(values.get('minimum'))});
  $('finStockEdit').close();
 },e.submitter);};
 $('finStockEditClose').onclick=()=>$('finStockEdit').close();
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-fin-stock-edit]');
  if(!button)return;
  const product=state.inventory.find(row=>row.id===button.dataset.finStockEdit);
  if(!product)return;
  for(const key of ['id','name','sku','price','minimum'])stockEditor.elements.namedItem(key).value=product[key]??'';
  $('finStockEdit').showModal();
 });
 $('finPayForm').onsubmit=e=>{e.preventDefault();perform(async()=>{await payPurchase($('finPayId').value,Number($('finPayAmount').value),$('finPayDate').value,$('finPayMethod').value);$('finPayDialog').close();},e.submitter);};
 $('finPayClose').onclick=()=>$('finPayDialog').close();$('finReceiptClose').onclick=()=>$('finReceiptDialog').close();
 document.querySelectorAll('[data-fin-period]').forEach(b=>b.onclick=()=>{mode=b.dataset.finPeriod;document.querySelectorAll('[data-fin-period]').forEach(x=>x.classList.toggle('active',x===b));render();});
 document.querySelectorAll('[data-fin-page]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-fin-page]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('[data-fin-section]').forEach(x=>x.hidden=x.dataset.finSection!==b.dataset.finPage);});
 document.addEventListener('click',e=>{const pay=e.target.closest('[data-fin-pay]'),voidBtn=e.target.closest('[data-fin-void]'),receipt=e.target.closest('[data-fin-receipt]');if(pay){const p=state.purchases.find(x=>x.id===pay.dataset.finPay),balance=Math.max(0,C(p.total)-sum(state.purchasePayments.filter(x=>x.purchaseId===p.id),x=>C(x.amount)))/100;resetDate($('finPayForm'));$('finPayId').value=p.id;$('finPayAmount').max=String(balance);$('finPayAmount').value=balance.toFixed(2);$('finPayDialog').showModal();}if(voidBtn&&confirm('¿Anular este gasto? Se conservará el registro.'))perform(()=>updateDoc(docRef('expenses',voidBtn.dataset.finVoid),{status:'Anulado',voidedAt:new Date().toISOString()}),voidBtn);if(receipt){const data=state.expenses.find(x=>x.id===receipt.dataset.finReceipt)?.receipt;if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data||'')){$('finReceiptImage').src=data;$('finReceiptDialog').showModal();}}});
 $('finCsv')?.addEventListener('click',()=>{
  const [from,to]=dateRange();
  const {movements}=financialSummary(state,from,to);
  const cell=value=>{
   if(typeof value==='number')return value.toFixed(2);
   const text=String(value??'');
   const safe=/^[\s\t\r]*[=+\-@]/.test(text)?"'"+text:text;
   return '"'+safe.replaceAll('"','""')+'"';
  };
  const rows=[['Fecha','Tipo','Referencia','Importe USD'],...movements.map(row=>[row.date,row.type,row.title,row.amount/100])];
  const file=new Blob(['\uFEFF',rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;
  link.download='nova-movimientos-'+from+'-'+to+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
 });
 $('finReport').onclick=()=>{try{const PDF=window.jspdf?.jsPDF;if(!PDF)throw Error('No se encuentra el generador PDF.');const [from,to]=dateRange(),s=financialSummary(state,from,to),pdf=new PDF();let y=18;const line=(t,bold=false)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(bold?14:10);const lines=pdf.splitTextToSize(String(t),180);for(const l of lines){if(y>278){pdf.addPage();y=18;}pdf.text(l,15,y);y+=6;}};line(state.profile.businessName||'Nova Cloud',true);line('Informe de flujo de caja | '+from+' a '+to,true);for(const [t,n] of [['Cobrado',s.gross],['IVU estimado en cobros',s.tax],['Ingresos sin IVU',s.income],['Sin clasificar',s.unknown],['Gastos pagados',s.expenses],['Compras pagadas',s.purchasePayments],['Flujo de caja',s.netCash],['Excedente operativo estimado',s.operatingCash],['Por cobrar (total)',s.receivable],['Por pagar (total)',s.supplierBalance]])line(t+': '+money(n));line('Estimacion de caja, no utilidad contable ni planilla fiscal.');line('Movimientos',true);for(const m of s.movements)line(m.date+' | '+m.title+' | '+money(m.amount/100));pdf.save('nova-finanzas-'+from+'-'+to+'.pdf');}catch(e){showMobileNotice(e.message,'danger');}};
 return {render};
}
