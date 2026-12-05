import { renderFieldPdf } from './field-pdf.js';

const api = 'sb_publishable_C80PjdtDeDfIT2z5EnUh5g_CiOUlUoG';
const base = 'https://cgpfpxueqciefclonghz.supabase.co/rest/v1/rpc/';
const token = location.hash.slice(1);
const $ = id => document.getElementById(id);
const status = $('customerStatus');
const intake = $('customerIntake');
const money = new Intl.NumberFormat('es-PR', { style: 'currency', currency: 'USD' });

async function call(method, body = {}) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const result = await fetch(base + method, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: api },
    body: JSON.stringify({ ...body, p_token: token }),
  });
  if (!result.ok) throw Error('No se pudo completar la solicitud. Intenta de nuevo.');
  return result.json();
}

function link(id, value) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return;
    $(id).href = url.href;
    $(id).hidden = false;
  } catch { /* Links are optional. */ }
}

function section(label, rows) {
  const area = document.createElement('section');
  const title = document.createElement('h2');
  title.textContent = label;
  area.append(title);
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No hay registros disponibles.';
    area.append(empty);
  }
  for (const [name, detail, reportId] of rows) {
    const row = document.createElement('article');
    const header = document.createElement('strong');
    const summary = document.createElement('p');
    header.textContent = name;
    summary.textContent = detail.filter(Boolean).join(' · ');
    row.append(header, summary);
    if(reportId) {
      const button=document.createElement('button');button.type='button';button.textContent='Descargar informe PDF';
      button.onclick=async()=>{
        button.disabled=true;
        try {
          const data=await call('nova_customer_report',{p_report:reportId});
          if(!data||!window.jspdf?.jsPDF)throw Error('El informe ya no está disponible.');
          renderFieldPdf(window.jspdf.jsPDF,data).save('nova-informe-'+data.report.date+'.pdf');
        } catch(error) { status.textContent=error.message; }
        finally { button.disabled=false; }
      };
      row.append(button);
    }
    area.append(row);
  }
  return area;
}

function renderPortal(record) {
  link('customerBooking', record.bookingUrl);
  if (record.invoices.some(row => row.balance > 0)) link('customerPayment', record.paymentUrl);
  $('portalSections').replaceChildren(
    section('Facturas', record.invoices.map(row => [row.number || 'Factura', [row.title, row.date, 'Total ' + money.format(row.total), 'Balance ' + money.format(row.balance)]])),
    section('Próximos mantenimientos', record.maintenance.map(row => [row.unit || 'Mantenimiento', [row.date]])),
    section('Equipos y garantías', record.equipment.map(row => [row.location || row.model || 'Equipo', [
      row.brand, row.model, row.serial && 'Serie ' + row.serial, row.partsWarranty && 'Piezas hasta ' + row.partsWarranty,
      row.laborWarranty && 'Labor hasta ' + row.laborWarranty, row.compressorWarranty && 'Compresor hasta ' + row.compressorWarranty,
    ]])),
    section('Visitas e informes', [...record.appointments.map(row => [row.title || 'Visita', [row.date,row.time,row.status]]),
      ...record.reports.map(row => [row.type || 'Informe técnico', [row.date,row.unit],row.reportId])]),
  );
  $('customerPortal').hidden = false;
  status.textContent = record.updatedAt ? 'Datos sincronizados el ' + new Date(record.updatedAt).toLocaleString('es-PR', { timeZone:'America/Puerto_Rico' }) + '.' : '';
}

intake.addEventListener('submit', async event => {
  event.preventDefault();
  const button = intake.querySelector('button[type=submit]');
  if (button.disabled) return;
  button.disabled = true;
  const values = new FormData(intake);
  try {
    const payload = Object.fromEntries(['name','phone','address','message','source'].map(key=>['p_'+key,values.get(key)]));
    if (!await call('nova_service_request',payload)) throw Error('No se pudo recibir la solicitud. Revisa los datos o contacta a la empresa.');
    status.textContent = 'Solicitud recibida. La empresa podrá contactarte al número indicado.';
    intake.reset();
    intake.hidden = true;
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

call('nova_customer_channel').then(record => {
  if (!record) { status.textContent = 'Este enlace no está disponible o venció.'; return; }
  $('customerBusiness').textContent = record.business || 'Atención al cliente';
  if (record.purpose === 'intake') { status.textContent=''; intake.hidden=false; }
  else renderPortal(record);
}).catch(error => { status.textContent = error.message; });
