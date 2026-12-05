import { customerAccessRequest } from './cloud.js';

const roles = { technician:'Técnico',office:'Oficina',accountant:'Contador' };
export function createTeam({ $,esc,showMobileNotice }) {
  const form=$('teamInviteForm');
  const role=form.elements.namedItem('role');
  const assignment=form.elements.namedItem('label');
  const list=$('teamMembers');
  const table='nova_team_members';
  const byEmail=email=>'?member_email=eq.'+encodeURIComponent(email);
  let records=[];

  async function open() {
    try {
      records=await customerAccessRequest(table,'?select=member_email,role,assignment_label,revoked_at&order=created_at.desc') || [];
      list.innerHTML=records.length?records.map(row=>`<article class="row-card">
        <h4>${esc(row.member_email)}</h4><p>${esc([roles[row.role],row.assignment_label,row.revoked_at?'Cancelado':'Activo'].filter(Boolean).join(' · '))}</p>
        ${row.revoked_at?'':`<button type="button" data-team-revoke="${esc(row.member_email)}">Cancelar acceso</button>`}
      </article>`).join(''):'<p class="empty">No hay accesos registrados.</p>';
    } catch(error) { showMobileNotice(error.message,'danger'); }
  }

  function showAssignment() {
    const visible=role.value==='technician';
    $('teamAssignment').hidden=!visible;
    assignment.required=visible;
  }
  showAssignment();
  role.addEventListener('change',showAssignment);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=form.querySelector('button[type=submit]');
    if(button.disabled)return;
    const email=form.elements.namedItem('email').value.trim().toLowerCase();
    const values={role:role.value,assignment_label:role.value==='technician'?assignment.value.trim():''};
    button.disabled=true;
    try {
      if(records.some(row=>row.member_email===email)){
        await customerAccessRequest(table,byEmail(email),{method:'PATCH',body:{...values,revoked_at:null}});
      } else await customerAccessRequest(table,'',{method:'POST',body:{...values,member_email:email}});
      form.reset();
      showAssignment();
      await open();
      showMobileNotice('Acceso guardado. La persona debe iniciar sesión en el portal con ese correo verificado.','ok');
    } catch(error) { showMobileNotice(error.message,'danger'); }
    finally { button.disabled=false; }
  });
  list.addEventListener('click',async event=>{
    const button=event.target.closest('[data-team-revoke]');
    if(!button||!confirm('¿Cancelar el acceso de este correo al portal del equipo?'))return;
    button.disabled=true;
    try {
      await customerAccessRequest(table,byEmail(button.dataset.teamRevoke),{method:'PATCH',body:{revoked_at:new Date().toISOString()}});
      await open();
    } catch(error) { showMobileNotice(error.message,'danger'); }
    finally { button.disabled=false; }
  });
  return {open};
}
