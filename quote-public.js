const base = 'https://cgpfpxueqciefclonghz.supabase.co';
const api = 'sb_publishable_C80PjdtDeDfIT2z5EnUh5g_CiOUlUoG';
const get = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('es-PR', { style: 'currency', currency: 'USD' }).format(n);
const token = location.hash.slice(1);
const form = get('quoteApprove');

async function quote(name = null) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const response = await fetch(base + '/rest/v1/rpc/nova_quote_link', {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: api },
    body: JSON.stringify({ p_token: token, p_name: name }),
  });
  if (!response.ok) throw Error('No se pudo consultar la cotización. Reintenta en unos minutos.');
  return response.json();
}

function render(result) {
  if (!result) {
    get('quoteDocument').hidden = form.hidden = true;
    get('quoteStatus').textContent = 'Este enlace no está disponible o venció.';
    return;
  }
  const { document: proposal, approved_at: approved } = result;
  get('quoteBusiness').textContent = proposal.business;
  get('quoteHeader').textContent = [proposal.title, proposal.number && 'Cotización ' + proposal.number, 'Vence ' + proposal.validUntil].filter(Boolean).join(' · ');
  get('quoteLines').replaceChildren(...proposal.items.map(item => {
    const row = document.createElement('p');
    const amount = document.createElement('b');
    amount.textContent = money(item.total);
    row.append(`${item.description} × ${item.qty}`, amount);
    return row;
  }));
  get('quoteTax').textContent = 'IVU ' + money(proposal.ivu);
  get('quoteTotal').textContent = 'Total ' + money(proposal.total);
  get('quoteNotes').textContent = proposal.notes;
  const deposit = get('quoteDeposit');
  deposit.hidden = true;
  if (approved && proposal.depositUrl) try {
    const url = new URL(proposal.depositUrl);
    if (url.protocol === 'https:' && !url.username && !url.password) {
      deposit.href = url.href;
      deposit.hidden = false;
    }
  } catch { /* The payment link is optional. */ }
  get('quoteStatus').textContent = approved
    ? 'Cotización aprobada el ' + new Date(approved).toLocaleDateString('es-PR', { timeZone: 'America/Puerto_Rico' }) + '.'
    : 'Revisa las partidas y el total antes de aprobar.';
  get('quoteDocument').hidden = false;
  form.hidden = Boolean(approved);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  try { render(await quote(form.elements.namedItem('name').value.trim())); }
  catch (error) { get('quoteStatus').textContent = error.message; }
  finally { button.disabled = false; }
});

quote().then(render).catch(error => { get('quoteStatus').textContent = error.message; });
