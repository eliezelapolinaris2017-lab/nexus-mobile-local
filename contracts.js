import { saveMaintenanceContract } from './local-db.js';
import { addMonthsClamped } from './maintenance.js';

export function createContracts({ $, state, today, clientBy, esc, showMobileNotice }) {
  const form = $('contractForm');
  const panel = $('contractEditor');
  const client = form.elements.namedItem('clientId');
  const fields = ['id','clientId','name','start','end','visits','interval','notes'];

  function renderAssets(selected = []) {
    const available = state.assets.filter(asset => asset.clientId === client.value);
    $('contractEquipment').innerHTML = available.length ? available.map(asset =>
      `<label class="field-check"><input type="checkbox" name="assetIds" value="${esc(asset.id)}" ${selected.includes(asset.id)?'checked':''}> ${esc(asset.location || asset.model || 'Equipo')}</label>`
    ).join('') : '<p>Registra al menos un equipo para este cliente.</p>';
  }

  function render() {
    const chosen = client.value;
    client.replaceChildren(new Option('Seleccionar cliente',''), ...state.clients.map(row => new Option(row.name,row.id)));
    client.value = chosen;
    const assetIds = new FormData(form).getAll('assetIds');
    renderAssets(assetIds);
    const currentDate = today();
    const rows = state.contracts.filter(contract => contract.type === 'maintenance');
    $('contractList').innerHTML = rows.length ? rows.map(contract => {
      const reports = state.fieldReports.filter(report => report.contractId === contract.id);
      const visits = new Set(reports.map(report => report.serviceId || report.date)).size;
      const last = reports.map(report=>report.date).sort().at(-1);
      const next = last ? addMonthsClamped(last, contract.interval) : contract.start;
      const scheduled = visits < contract.visits && next <= contract.end ? ' · Próxima según frecuencia ' + next : '';
      const status = currentDate > contract.end ? 'Vencido' : currentDate < contract.start ? 'Programado' : 'Vigente';
      return `<article class="row-card"><div class="top"><div><h4>${esc(contract.name)}</h4><p>${esc(clientBy(contract.clientId).name||'Cliente')} · ${esc(status)}</p></div></div>
        <p>${esc(contract.start)} a ${esc(contract.end)} · ${contract.assetIds.length} equipos</p>
        <p>${visits} de ${contract.visits} visitas realizadas${esc(scheduled)}</p>
        <div class="actions"><button type="button" data-contract-edit="${esc(contract.id)}">Editar contrato</button>
        <button type="button" data-contract-renew="${esc(contract.id)}">Preparar renovación</button></div>
      </article>`;
    }).join('') : '<p class="empty">No hay contratos registrados.</p>';
  }

  function fill(values = {}) {
    form.reset();
    for (const key of fields) form.elements.namedItem(key).value = values[key] ?? ({start:today(),visits:2,interval:6}[key] || '');
    renderAssets(values.assetIds);
  }

  fill();
  client.addEventListener('change', () => renderAssets());
  $('contractNew').addEventListener('click', () => fill());
  $('contractList').addEventListener('click', event => {
    const button = event.target.closest('[data-contract-edit],[data-contract-renew]');
    if (!button) return;
    const record = state.contracts.find(row => row.id === (button.dataset.contractEdit || button.dataset.contractRenew));
    if (!record) return;
    if (button.dataset.contractRenew) {
      const start = new Date(record.end + 'T12:00:00Z');
      start.setUTCDate(start.getUTCDate() + 1);
      fill({ ...record, id:'', start:start.toISOString().slice(0,10), end:'' });
    } else fill(record);
    panel.open = true;
    form.elements.namedItem('name').focus();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('[type=submit]');
    if (button.disabled) return;
    const data = new FormData(form);
    const input = Object.fromEntries(fields.filter(key => key !== 'id').map(key => [key,data.get(key).trim()]));
    button.disabled = true;
    try {
      await saveMaintenanceContract({ ...input, visits:Number(input.visits), interval:Number(input.interval), assetIds:data.getAll('assetIds') }, data.get('id'));
      fill();
      panel.open = false;
      showMobileNotice('Contrato guardado.', 'ok');
    } catch (error) {
      showMobileNotice(error.message || 'No se pudo guardar el contrato.', 'danger');
    } finally {
      button.disabled = false;
    }
  });
  return { render };
}
