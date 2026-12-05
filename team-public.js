import { createOfficeEditor } from './team-office.js';

const api = 'sb_publishable_C80PjdtDeDfIT2z5EnUh5g_CiOUlUoG';
const base = 'https://cgpfpxueqciefclonghz.supabase.co';
const $ = id=>document.getElementById(id);
const status=$('teamStatus');
const login=$('teamLogin');
const content=$('teamContent');
const company=$('teamCompany');
const money=new Intl.NumberFormat('es-PR',{style:'currency',currency:'USD'});
const roleNames={accountant:'Contador',office:'Oficina',technician:'Técnico'};
let session=null;
let businesses=[];

async function post(path,body,authenticated=false) {
  const headers={'Content-Type':'application/json',apikey:api};
  if(authenticated)headers.Authorization='Bearer '+session;
  const response=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(body)});
  if(!response.ok){
    const payload=await response.json().catch(()=>null);
    throw Error(authenticated?payload?.message||'No se pudo consultar el acceso. Inicia sesión de nuevo si expiró.':'Verifica el correo, la contraseña y la confirmación de tu cuenta.');
  }
  return response.json();
}
const query=(proc,body)=>post('/rest/v1/rpc/'+proc,body,true);
const office=createOfficeEditor({query,owner:()=>company.value,status,reload:showCompany});

function records(title,rows,format,action) {
  const part=document.createElement('section');
  const header=document.createElement('h2');header.textContent=title;part.append(header);
  if(!rows.length){const p=document.createElement('p');p.textContent='No hay registros.';part.append(p);}
  for(const row of rows){
    const card=document.createElement('article'),name=document.createElement('strong'),detail=document.createElement('p');
    const [label,...lines]=format(row);name.textContent=label;detail.textContent=lines.filter(Boolean).join(' · ');
    card.append(name,detail);
    if(action)action(card,row);
    part.append(card);
  }
  return part;
}

function exportRows(rows,extension) {
  const date=new Date().toISOString().slice(0,10);
  if(extension==='pdf'&&window.jspdf?.jsPDF){
    const doc=new window.jspdf.jsPDF();
    let y=18;
    doc.text('Nova Cloud · Movimientos contables',14,y);
    for(const row of rows){
      for(const line of doc.splitTextToSize(row.join(' | '),180)){
        y+=6;if(y>280){doc.addPage();y=16;}doc.setFontSize(9);doc.text(line,14,y);
      }
    }
    doc.save('nova-contable-'+date+'.pdf');
    return;
  }
  const safe=value=>{
    if(typeof value==='number')return value.toFixed(2);
    const text=String(value??'');
    return '"'+(/^[\s]*[=+@-]/.test(text)?"'"+text:text).replaceAll('"','""')+'"';
  };
  const blob=new Blob(['\uFEFF',rows.map(row=>row.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='nova-contable-'+date+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}

function accountant(view) {
  const target=$('teamView');
  const months=[...new Set([...view.payments,...view.expenses,...view.supplierPayments,...view.invoices].map(row=>String(row.date||'').slice(0,7)).filter(Boolean))].sort().reverse();
  const toolbar=document.createElement('section');
  const label=document.createElement('label');label.textContent='Mes del reporte';
  const select=document.createElement('select');
  select.replaceChildren(...months.map(month=>new Option(month,month)));
  const buttons=['csv','pdf'].map(extension=>{
    const button=document.createElement('button');button.textContent='Exportar '+extension.toUpperCase();return [button,extension];
  });
  const report=document.createElement('div');label.append(select);toolbar.append(label,...buttons.map(([button])=>button));
  target.append(toolbar,report);
  const billRow=row=>[row.number||'Factura',row.date,'Total '+money.format(row.total),row.status,Number(row.cost)>0?'Margen '+money.format(Number(row.total)-Number(row.tax||0)-Number(row.cost)):'Sin costos registrados'];
  function filtered() {
    const period=select.value;
    return ['invoices','payments','purchases','expenses','supplierPayments'].map(key=>view[key].filter(row=>String(row.date).startsWith(period)));
  }
  function show() {
    const [invoices,payments,purchases,expenses,supplierPayments]=filtered();
    const sum=(rows,key)=>rows.reduce((n,row)=>n+(Number(row[key])||0),0);
    const summary=document.createElement('p');
    summary.textContent=['Facturado '+money.format(sum(invoices,'total')),'Cobrado '+money.format(sum(payments,'amount')),
      'Flujo de caja '+money.format(sum(payments,'amount')-sum(expenses,'amount')-sum(supplierPayments,'amount'))].join(' · ');
    report.replaceChildren(summary,records('Facturas',invoices,billRow),
     records('Cobros registrados',payments,row=>[row.invoice||'Cobro',row.date,row.method,money.format(row.amount)]),
     records('Compras',purchases,row=>[row.supplier||'Suplidor',row.date,money.format(row.total),row.number&&'OC '+row.number],(card,row)=>{
      if(!row.hasOriginal)return;
      const button=document.createElement('button');button.type='button';button.textContent='Descargar factura original';
      button.onclick=async()=>{
       try {
        const original=await query('nova_team_purchase_file',{p_owner:company.value,p_purchase:row.id});
        if(!original||!/^data:(application\/pdf|image\/(jpeg|png));base64,[A-Za-z0-9+/=]+$/.test(original.data))throw Error('No hay archivo disponible.');
        const link=document.createElement('a');link.href=original.data;link.download=original.name||'factura-original';link.click();
       } catch(error){status.textContent=error.message;}
      };
      card.append(button);
     }),
     records('Gastos',expenses,row=>[row.category||'Gasto',row.date,money.format(row.amount)]),
     records('Pagos a suplidores',supplierPayments,row=>[row.supplier||'Suplidor',row.date,row.method,money.format(row.amount)]),
     records('Vigencia de contratos',view.contracts,row=>['Contrato de mantenimiento',row.start,row.end,row.visits&&row.visits+' visitas']));
  }
  select.onchange=show;show();
  for(const [button,extension] of buttons)button.onclick=()=>{
    const [invoices,payments,purchases,expenses,supplierPayments]=filtered();
    exportRows([['Fecha','Concepto','Referencia','Importe USD'],
      ...invoices.map(row=>[row.date,'Factura',row.number,Number(row.total)]),
      ...payments.map(row=>[row.date,'Cobro',row.invoice,Number(row.amount)]),
      ...purchases.map(row=>[row.date,'Compra',row.supplier,Number(row.total)]),
      ...expenses.map(row=>[row.date,'Gasto',row.category,Number(row.amount)]),
      ...supplierPayments.map(row=>[row.date,'Pago a suplidor',row.supplier,Number(row.amount)]),
    ],extension);
  };
}

async function showCompany() {
  const target=$('teamView');
  target.replaceChildren();
  if(!company.value)return;
  try {
    const activeSession=session,activeCompany=company.value;
    const result=await query('nova_team_read',{p_owner:activeCompany});
    if (session!==activeSession || company.value!==activeCompany) return;
    if(!result){status.textContent='Este acceso no está disponible.';return;}
    status.textContent=result.business+' · '+roleNames[result.role];
    if(result.role==='accountant')accountant(result);
    else {
      const appointment=row=>[row.title||'Servicio',row.date,row.time,row.status,row.zone,row.technician,row.client,row.address,row.phone];
      if(result.role==='office'){
        const page=await query('nova_office_list',{p_owner:activeCompany});
        if(session!==activeSession||company.value!==activeCompany)return;
        if(!page){status.textContent='El acceso de oficina ya no está disponible.';return;}
        target.append(records('Citas y trabajos',page.appointments,appointment,(card,row)=>card.append(office.button('services',row))),
          records('Facturas',page.invoices,row=>[row.number||'Factura',row.date,row.status,row.client,money.format(row.total)],
          (card,row)=>card.append(office.button('invoices',row))));
      }else target.append(records('Citas y trabajos',result.appointments,appointment));
    }
  } catch(error){status.textContent=error.message;}
}

login.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=login.querySelector('button');if(button.disabled)return;
  button.disabled=true;
  try {
    const data=new FormData(login);
    const access=await post('/auth/v1/token?grant_type=password',{email:data.get('email'),password:data.get('password')});
    session=access.access_token;
    login.reset();
    businesses=await query('nova_team_read',{p_owner:null})||[];
    if(!businesses.length){session=null;status.textContent='Este correo no tiene acceso de equipo activo.';return;}
    company.replaceChildren(...businesses.map(row=>new Option(row.name,row.owner)));
    login.hidden=true;content.hidden=false;
    await showCompany();
  } catch(error){status.textContent=error.message;}
  finally{button.disabled=false;}
});
company.addEventListener('change',showCompany);
$('teamReload').addEventListener('click',showCompany);
$('teamLogout').addEventListener('click',()=>{
  office.close();session=null;businesses=[];company.replaceChildren();$('teamView').replaceChildren();content.hidden=true;login.hidden=false;status.textContent='';
});
