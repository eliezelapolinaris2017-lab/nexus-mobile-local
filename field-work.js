import { saveEquipment, saveFieldReport } from './local-db.js';
import { normalizeClientSearch } from './client-search.js';
import { refrigerants } from './refrigerant-data.js';
import { checklists, readings, installationReadings, refrigerantLog, readNumber, lineTemperatureDifference } from './field-readings.js';
import qrcode from './vendor/qrcode-generator.js';
import { renderFieldPdf } from './field-pdf.js';

const numberFields = new Set([...readings, ...installationReadings, ...refrigerantLog.slice(0, 2)].map(([key]) => key));
const assetFields = ['clientId', 'address', 'location', 'brand', 'model', 'serial', 'btu', 'refrigerant', 'installed', 'intervalMonths', 'partsWarranty', 'compressorWarranty', 'laborWarranty', 'warrantyNotes', 'manualUrl', 'diagramUrl', 'partNotes'];
const reportFields = ['assetId', 'serviceId', 'contractId', 'date', 'type', 'code', 'symptoms', 'findings', 'work', 'recommendations'];
const reportGroups = { before: readings, after: readings, installation: installationReadings, refrigerantLog };

async function resizePhoto(file) {
  if (!file || file.size > 15 * 1024 * 1024) throw Error('Selecciona una foto de hasta 15 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const context = canvas.getContext('2d');
    if (!context) throw Error('No se pudo preparar la foto.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL('image/jpeg', 0.73);
    if (result.length > 480000) throw Error('La foto es demasiado grande.');
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const byDate = (a, b) => String(b.date).localeCompare(a.date) || String(b.createdAt).localeCompare(a.createdAt);
const photoUrl = value => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value || '') ? value : '';

export function createFieldWork({ $, state, esc, today, clientBy, switchTab, showMobileNotice, downloadPdfFile }) {
  const assetForm = $('fieldAssetForm');
  const reportForm = $('fieldReportForm');
  const assetDialog = $('fieldAssetDialog');
  const reportDialog = $('fieldReportDialog');
  const reportType = reportForm.elements.namedItem('type');
  const clientFilter = $('fieldClientFilter');
  let selectedAsset = '';
  let assetId = '';
  let reportId = '';
  let pendingService = '';
  let openedLink = '';
  let assetPhoto = {};
  let reportPhotos = {};

  for (const name of Object.keys(refrigerants)) assetForm.elements.namedItem('refrigerant').add(new Option(name, name));
  for (const name of Object.keys(checklists)) reportType.add(new Option(name, name));
  for (const [group, fields] of Object.entries(reportGroups)) {
    reportForm.querySelector('[data-field-group="' + group + '"]').innerHTML = fields.map(([key, label]) => {
      const isNumber = numberFields.has(key);
      return `<label>${label}<input name="${group}.${key}" ${isNumber ? 'inputmode="decimal"' : ''} maxlength="${isNumber ? 12 : 50}"></label>`;
    }).join('');
  }

  function options(select, placeholder, rows, entryLabel, value = select.value) {
    select.replaceChildren(new Option(placeholder, ''), ...rows.map(row => new Option(entryLabel(row), row.id)));
    select.value = value;
    if (select.selectedIndex < 0) select.value = '';
  }

  const assetLabel = asset => [asset.location, asset.brand, asset.model].filter(Boolean).join(' · ') || 'Equipo';
  const clientLabel = client => client.name || 'Cliente';
  const assetBy = id => state.assets.find(asset => asset.id === id);
  function render() {
    options(clientFilter, 'Todos los clientes', state.clients, clientLabel);
    const query = normalizeClientSearch($('fieldSearch').value);
    const rows = state.assets.filter(asset => {
      const address = asset.address || clientBy(asset.clientId).address;
      const summary = [clientBy(asset.clientId).name, address, assetLabel(asset), asset.serial].join(' ');
      return (!clientFilter.value || clientFilter.value === asset.clientId) && normalizeClientSearch(summary).includes(query);
    });
    $('fieldAssetList').innerHTML = rows.length ? rows.map(asset => `
      <article class="row-card">
        <button type="button" class="field-asset-title" data-field-open="${esc(asset.id)}">${esc(assetLabel(asset))}</button>
        <p>${esc([clientBy(asset.clientId).name, asset.address, asset.serial && 'Serie ' + asset.serial].filter(Boolean).join(' · '))}</p>
      </article>`).join('') : '<p class="empty">No hay equipos para esta búsqueda.</p>';
    renderHistory();
  }

  function renderHistory() {
    const asset = assetBy(selectedAsset);
    const panel = $('fieldHistoryPanel');
    panel.hidden = !asset;
    if (!asset) return;
    $('fieldHistoryTitle').textContent = assetLabel(asset);
    $('fieldAssetMeta').textContent = [clientBy(asset.clientId).name, asset.address, asset.btu && asset.btu + ' BTU', asset.refrigerant, asset.serial && 'Serie ' + asset.serial, asset.installed && 'Instalado ' + asset.installed].filter(Boolean).join(' · ');
    $('fieldWarranty').textContent = [
      asset.partsWarranty && 'Piezas hasta ' + asset.partsWarranty,
      asset.compressorWarranty && 'Compresor hasta ' + asset.compressorWarranty,
      asset.laborWarranty && 'Labor hasta ' + asset.laborWarranty, asset.warrantyNotes,
    ].filter(Boolean).join(' · ');
    const technical = $('fieldTechnicalLinks');
    technical.replaceChildren();
    for (const [label,key] of [['Manual del equipo','manualUrl'],['Diagrama eléctrico','diagramUrl']]) {
      if (!/^https:\/\//i.test(asset[key]||'')) continue;
      const link = document.createElement('a');
      link.href=asset[key];link.textContent=label;link.target='_blank';link.rel='noopener noreferrer';
      const row=document.createElement('p');row.append(link);technical.append(row);
    }
    if(asset.partNotes){const notes=document.createElement('p');notes.textContent=asset.partNotes;technical.append(notes);}
    const plate = $('fieldPlate');
    const photo = photoUrl(asset.platePhoto);
    if (photo) plate.src = photo;
    else plate.removeAttribute('src');
    plate.hidden = !photo;
    const reminder = state.followups.find(item => item.assetId === asset.id && item.sourceType === 'equipment-report');
    $('fieldNextService').textContent = reminder ? 'Próximo mantenimiento · ' + reminder.dueDate : '';
    const history = state.fieldReports.filter(report => report.assetId === asset.id).sort(byDate);
    $('fieldReports').innerHTML = history.length ? history.map(report => {
      const invoices = report.serviceId ? state.invoices.filter(invoice => invoice.serviceId === report.serviceId) : [];
      return `<article class="row-card">
        <div class="top"><h4>${esc(report.type)}</h4><span>${esc(report.date)}</span></div>
        <p>${esc(report.findings || report.work || report.symptoms || '')}</p>
        <div class="actions">
          <button type="button" data-field-edit-report="${esc(report.id)}">Abrir informe</button>
          <button type="button" data-field-pdf="${esc(report.id)}">Descargar PDF</button>
          <button type="button" data-field-share="${esc(report.id)}">Compartir PDF</button>
          ${invoices.map(invoice => `<button type="button" data-view-invoice="${esc(invoice.id)}">${esc(invoice.number || 'Factura')}</button>`).join('')}
        </div>
      </article>`;
    }).join('') : '<p class="empty">Este equipo todavía no tiene informes.</p>';
  }

  function photoControl(form, valueByName) {
    for (const control of form.querySelectorAll('[data-field-photo]')) {
      const input = control.querySelector('input');
      const name = input.name;
      const preview = control.querySelector('img');
      const remove = control.querySelector('button');
      const status = control.querySelector('small');

      function paint() {
        const photo = photoUrl(valueByName()[name]);
        if (photo) preview.src = photo;
        else preview.removeAttribute('src');
        preview.hidden = remove.hidden = !photo;
      }

      input.addEventListener('change', async () => {
        const file = input.files[0];
        if (!file) return;
        const values = valueByName();
        const submit = form.querySelector('[type=submit]');
        form.dataset.loadingPhoto = String(Number(form.dataset.loadingPhoto || 0) + 1);
        submit.disabled = true;
        remove.disabled = true;
        status.textContent = 'Preparando foto…';
        try {
          values[name] = await resizePhoto(file);
          if (values === valueByName()) {
            status.textContent = '';
            paint();
          }
        } catch {
          if (values === valueByName()) status.textContent = 'No se pudo abrir la foto. Prueba con una imagen JPG o PNG de hasta 15 MB.';
        } finally {
          if (values === valueByName()) {
            form.dataset.loadingPhoto = String(Number(form.dataset.loadingPhoto || 1) - 1);
            submit.disabled = Number(form.dataset.loadingPhoto) > 0;
            remove.disabled = false;
            input.value = '';
          }
        }
      });
      remove.addEventListener('click', () => {
        valueByName()[name] = '';
        input.value = '';
        status.textContent = '';
        paint();
      });
      form.addEventListener('fieldreset', () => {
        status.textContent = '';
        remove.disabled = false;
        paint();
      });
    }
  }

  photoControl(assetForm, () => assetPhoto);
  photoControl(reportForm, () => reportPhotos);

  function reset(form, fields, values) {
    form.reset();
    form.dataset.loadingPhoto = '0';
    form.querySelector('[type=submit]').disabled = false;
    form.querySelector('[role=alert]').textContent = '';
    for (const name of fields) form.elements.namedItem(name).value = values[name] ?? '';
    form.dispatchEvent(new Event('fieldreset'));
  }

  function openAsset(asset, clientId = '') {
    assetId = asset?.id || '';
    assetPhoto = { platePhoto: asset?.platePhoto || '' };
    options(assetForm.elements.namedItem('clientId'), 'Seleccionar cliente', state.clients, clientLabel, asset?.clientId || clientId);
    reset(assetForm, assetFields, {
      intervalMonths: 6, address: clientBy(clientId).address || '', ...asset, clientId: asset?.clientId || clientId,
    });
    $('fieldAssetDialogTitle').textContent = asset ? 'Editar equipo' : 'Registrar equipo';
    assetDialog.showModal();
  }

  function refreshContracts(value = reportForm.elements.namedItem('contractId').value) {
    const asset = assetBy(reportForm.elements.namedItem('assetId').value);
    const date = reportForm.elements.namedItem('date').value;
    const isMaintenance = ['Mantenimiento preventivo','Limpieza profunda'].includes(reportType.value);
    const eligible = !asset || !isMaintenance ? [] : state.contracts.filter(contract =>
      contract.type === 'maintenance' && contract.clientId === asset.clientId &&
      contract.assetIds.includes(asset.id) && contract.start <= date && contract.end >= date);
    options(reportForm.elements.namedItem('contractId'), 'Sin contrato', eligible, contract => contract.name, value);
  }

  function setChecklist(checklist = []) {
    $('fieldChecklist').innerHTML = (checklists[reportType.value] || []).map(item => `
      <label class="field-check"><input type="checkbox" name="checklist" value="${esc(item)}" ${checklist.includes(item) ? 'checked' : ''}>${esc(item)}</label>`).join('');
    $('fieldInstallation').hidden = reportType.value !== 'Instalación';
  }

  function openReport(asset, serviceId = '', report = null) {
    const service = state.services.find(work => work.id === serviceId);
    const existing = report || (asset && serviceId ? state.fieldReports.find(entry => entry.assetId === asset.id && entry.serviceId === serviceId) : null);
    pendingService = '';
    reportId = existing?.id || '';
    reportPhotos = { photoBefore: existing?.photoBefore || '', photoAfter: existing?.photoAfter || '' };
    const clientId = service?.clientId || existing?.clientId || asset?.clientId;
    const relevantAssets = clientId ? state.assets.filter(row => row.clientId === clientId) : state.assets;
    options(reportForm.elements.namedItem('assetId'), 'Seleccionar equipo', relevantAssets, assetLabel);
    const assetSelect = reportForm.elements.namedItem('assetId');
    const available = asset?.id || (relevantAssets.length === 1 ? relevantAssets[0].id : '');
    reset(reportForm, reportFields, { assetId: available, serviceId, date: today(), type: 'Diagnóstico', ...existing });
    if (assetSelect.selectedIndex < 0) assetSelect.value = '';
    for (const [group, fields] of Object.entries(reportGroups)) {
      for (const [key] of fields) reportForm.elements.namedItem(group + '.' + key).value = existing?.[group]?.[key] ?? '';
    }
    $('fieldReportDialogTitle').textContent = existing ? 'Editar informe técnico' : 'Nuevo informe técnico';
    $('fieldReportWork').textContent = service?.title || '';
    reportForm.elements.namedItem('portalVisible').checked = existing?.portalVisible === true;
    setChecklist(existing?.checklist || []);
    refreshContracts(existing?.contractId || '');
    reportForm.querySelectorAll('[data-field-calculate] + p').forEach(output => { output.textContent = ''; });
    if (!relevantAssets.length) {
      showMobileNotice('Registra el equipo del cliente antes de preparar el informe.');
      pendingService = serviceId;
      openAsset(null, clientId);
      return;
    }
    reportDialog.showModal();
  }

  function values(form, fields) {
    return Object.fromEntries(fields.map(key => [key, form.elements.namedItem(key).value.trim()]));
  }

  function withSubmit(form, handler) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('[type=submit]');
      const error = form.querySelector('[role=alert]');
      if (button.disabled) return;
      error.textContent = '';
      button.disabled = true;
      try { await handler(); }
      catch (e) { error.textContent = e.message || 'No se pudo guardar.'; }
      finally { button.disabled = false; }
    });
  }

  withSubmit(assetForm, async () => {
    const input = values(assetForm, assetFields);
    if (!input.location) throw Error('Escribe el nombre o la ubicación del equipo.');
    for (const key of ['manualUrl','diagramUrl']) {
      if (!input[key]) continue;
      const url=new URL(input[key]);
      if(url.protocol!=='https:'||url.username||url.password)throw Error('Los enlaces técnicos deben usar HTTPS.');
    }
    const saved = { ...input, ...assetPhoto, intervalMonths: Number(input.intervalMonths) };
    selectedAsset = await saveEquipment(saved, assetId);
    if (!state.assets.some(row => row.id === selectedAsset)) state.assets.push({ ...saved, id: selectedAsset });
    clientFilter.value = input.clientId;
    $('fieldSearch').value = '';
    assetDialog.close();
    switchTab('mField');
    render();
    showMobileNotice('Equipo guardado.', 'ok');
    if (pendingService) openReport(assetBy(selectedAsset), pendingService);
  });

  withSubmit(reportForm, async () => {
    const input = values(reportForm, reportFields);
    input.checklist = new FormData(reportForm).getAll('checklist');
    input.portalVisible = reportForm.elements.namedItem('portalVisible').checked;
    for (const [group, fields] of Object.entries(reportGroups)) {
      if (group === 'installation' && input.type !== 'Instalación') continue;
      const groupValues = {};
      for (const [key, label] of fields) {
        const value = reportForm.elements.namedItem(group + '.' + key).value.trim();
        if (!value) continue;
        const number = numberFields.has(key) ? readNumber(value) : value;
        if (typeof number === 'number' && !Number.isFinite(number)) throw Error('Revisa el valor de ' + label + '.');
        groupValues[key] = number;
      }
      input[group] = groupValues;
    }
    await saveFieldReport({ ...input, ...reportPhotos }, reportId);
    selectedAsset = input.assetId;
    reportDialog.close();
    switchTab('mField');
    render();
    showMobileNotice('Informe técnico guardado.', 'ok');
  });

  async function exportReport(id, share) {
    try {
      const report = state.fieldReports.find(row => row.id === id);
      if (!report || !window.jspdf?.jsPDF) throw Error('Informe PDF no disponible.');
      const pdf = renderFieldPdf(window.jspdf.jsPDF, {
        profile: state.profile || {}, client: clientBy(report.clientId), asset: report.equipment || assetBy(report.assetId) || {}, report,
      });
      const filename = `nova-informe-${report.date}-${id.slice(0, 8)}.pdf`;
      const file = new File([pdf.output('blob')], filename, { type: 'application/pdf' });
      if (share && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: 'Informe técnico HVAC', files: [file] });
      } else {
        downloadPdfFile(file, filename);
        if (share) showMobileNotice('PDF descargado. Puedes adjuntarlo desde WhatsApp.');
      }
    } catch (e) {
      if (e.name !== 'AbortError') showMobileNotice(e.message || 'No se pudo abrir el informe.', 'danger');
    }
  }

  function downloadLabel() {
    const asset = assetBy(selectedAsset);
    const PDF = window.jspdf?.jsPDF;
    if (!asset || !PDF) return;
    try {
      const url = new URL('index.html', location.href);
      url.hash = 'equipo=' + encodeURIComponent(asset.id);
      const code = qrcode(0, 'M');
      code.addData(url.href);
      code.make();
      const size = code.getModuleCount();
      const pdf = new PDF({ orientation: 'landscape', unit: 'pt', format: [288, 180] });
      const module = 2;
      const left = 16;
      const top = (180 - size * module) / 2;
      pdf.setFillColor(0);
      for (let row = 0; row < size; row++) {
        for (let column = 0; column < size; column++) {
          if (code.isDark(row, column)) pdf.rect(left + column * module, top + row * module, module, module, 'F');
        }
      }
      const x = left + size * module + 16;
      const labelWidth = 288 - x - 15;
      let y = 37;
      const text = (value, fontSize, style = 'normal') => {
        pdf.setFont('helvetica', style);
        pdf.setFontSize(fontSize);
        const lines = pdf.splitTextToSize(value, labelWidth).slice(0, 3);
        pdf.text(lines, x, y);
        y += lines.length * (fontSize + 2) + 7;
      };
      text(state.profile?.businessName || 'Nova Cloud', 13, 'bold');
      text(asset.location || 'Equipo HVAC', 12, 'bold');
      text([asset.brand, asset.model].filter(Boolean).join(' '), 10);
      text('Abre el expediente con tu cuenta de Nova Cloud.', 9);
      pdf.save('nova-etiqueta-qr-' + asset.id.slice(0, 8) + '.pdf');
    } catch (error) {
      showMobileNotice(error.message || 'No se pudo crear la etiqueta.', 'danger');
    }
  }

  function openLinked() {
    const link = location.hash;
    if (openedLink === link) return;
    if (!link.startsWith('#equipo=')) {
      openedLink = '';
      return;
    }
    const id = link.slice('#equipo='.length);
    const asset = assetBy(id);
    if (!asset) return;
    openedLink = link;
    $('fieldSearch').value = '';
    options(clientFilter, 'Todos los clientes', state.clients, clientLabel, asset.clientId);
    selectedAsset = id;
    switchTab('mField');
  }

  addEventListener('hashchange', () => {
    if (!$('mobileApp').classList.contains('hidden')) openLinked();
  });

  function showClient(clientId) {
    $('fieldSearch').value = '';
    options(clientFilter, 'Todos los clientes', state.clients, clientLabel, clientId);
    const matches = state.assets.filter(asset => asset.clientId === clientId);
    selectedAsset = matches[0]?.id || '';
    switchTab('mField');
    render();
  }

  reportType.addEventListener('change', () => { setChecklist(); refreshContracts(); });
  for (const field of ['assetId','date']) reportForm.elements.namedItem(field).addEventListener('change', () => refreshContracts());
  $('fieldSearch').addEventListener('input', render);
  clientFilter.addEventListener('change', () => { selectedAsset = ''; render(); });
  $('fieldNewAsset').addEventListener('click', () => openAsset(null, clientFilter.value));
  $('fieldQrLabel').addEventListener('click', downloadLabel);
  $('fieldEditAsset').addEventListener('click', () => openAsset(assetBy(selectedAsset)));
  $('fieldNewReport').addEventListener('click', () => openReport(assetBy(selectedAsset)));
  $('fieldAssetClose').addEventListener('click', () => { pendingService = ''; assetDialog.close(); });
  assetDialog.addEventListener('cancel', () => { pendingService = ''; });
  $('fieldReportClose').addEventListener('click', () => reportDialog.close());
  assetForm.elements.namedItem('clientId').addEventListener('change', event => {
    const address = assetForm.elements.namedItem('address');
    if (!address.value.trim()) address.value = clientBy(event.target.value).address || '';
  });

  reportForm.querySelectorAll('[data-field-calculate]').forEach(button => button.addEventListener('click', () => {
    const group = button.dataset.fieldCalculate;
    const name = assetBy(reportForm.elements.namedItem('assetId').value)?.refrigerant;
    const field = key => reportForm.elements.namedItem(group + '.' + key);
    const superheat = lineTemperatureDifference(name, 'superheat', readNumber(field('suction').value), readNumber(field('suctionLine').value));
    const subcooling = lineTemperatureDifference(name, 'subcooling', readNumber(field('liquid').value), readNumber(field('liquidLine').value));
    field('superheat').value = superheat ? superheat.difference.toFixed(1) : '';
    field('subcooling').value = subcooling ? subcooling.difference.toFixed(1) : '';
    const outputs = [superheat && 'SH ' + superheat.difference.toFixed(1) + ' °F', subcooling && 'SC ' + subcooling.difference.toFixed(1) + ' °F'].filter(Boolean);
    button.nextElementSibling.textContent = outputs.length
      ? outputs.join(' · ') + (superheat?.estimated || subcooling?.estimated ? ' · Saturación interpolada.' : '')
      : 'Verifica el refrigerante del equipo y las presiones y temperaturas de línea.';
  }));

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { fieldClient, fieldOpen, fieldWork, fieldEditReport, fieldPdf, fieldShare } = button.dataset;
    if (fieldClient) showClient(fieldClient);
    if (fieldOpen) {
      selectedAsset = fieldOpen;
      renderHistory();
      $('fieldHistoryTitle').focus();
    }
    if (fieldWork) {
      const work = state.services.find(row => row.id === fieldWork);
      if (work) openReport(null, work.id);
    }
    if (fieldEditReport) {
      const report = state.fieldReports.find(row => row.id === fieldEditReport);
      if (report) openReport(assetBy(report.assetId), report.serviceId, report);
    }
    if (fieldPdf || fieldShare) void exportReport(fieldPdf || fieldShare, Boolean(fieldShare));
  });

  return {
    render,
    openLinked,
    openAssetById(id) {
      const asset = assetBy(id);
      if (!asset) return;
      showClient(asset.clientId);
      selectedAsset = id;
      renderHistory();
      $('fieldHistoryTitle').focus();
    },
  };
}
