const durations = [30, 60, 90, 120, 180, 240, 480];
const money = new Intl.NumberFormat('es-PR', { style:'currency',currency:'USD' });

export function createOfficeEditor({ query, owner, status, reload }) {
  const dialog = document.getElementById('teamOfficeDialog');
  const form = document.getElementById('teamOfficeForm');
  const fields = form.querySelector('[data-office-fields]');
  const error = form.querySelector('[role=alert]');
  const submit = form.querySelector('[type=submit]');
  let current = null;
  let saving = false;

  function input(label, name, value, type = 'text', options = {}) {
    const container=document.createElement('label');
    const field=document.createElement(type==='textarea'?'textarea':'input');
    if(type!=='textarea')field.type=type;
    field.name=name;
    if(type==='textarea')field.rows=3;
    Object.assign(field,options);
    field.value=value??'';
    container.append(label,field);
    return container;
  }

  function open(kind,row) {
    current={kind,row,owner:owner()};
    fields.replaceChildren();
    error.textContent='';
    document.getElementById('teamOfficeTitle').textContent=kind==='services'?'Editar cita':'Editar factura '+(row.number||'');
    if(kind==='services'){
      fields.append(input('Servicio','title',row.title,'text',{required:true,maxLength:160}),
       input('Fecha','date',row.date,'date',{required:true}),input('Hora','time',row.time||'08:00','time',{required:true}),
       input('Duración (minutos)','duration',row.duration||durations[1],'number',{required:true,min:15,max:480}),
       input('Técnico','technician',row.technician,'text',{maxLength:80}),input('Zona','zone',row.zone,'text',{maxLength:80}),
       input('Dirección','address',row.address,'text',{maxLength:250}),input('Notas','note',row.note,'textarea',{maxLength:2000}));
    }else{
      const summary=document.createElement('p');
      summary.textContent='Total actual '+money.format(row.total);
      fields.append(summary,input('Vence','date',row.due||row.date,'date',{required:true,min:row.date||''}),
        input('Notas','notes',row.notes,'textarea',{maxLength:300}));
      if(row.pricing&&row.items?.length){
        for(const [i,item] of row.items.entries()){
          const block=document.createElement('fieldset'),label=document.createElement('legend');
          label.textContent='Partida '+(i+1);
          block.append(label,input('Descripción','description-'+i,item.description,'text',{required:true,maxLength:220}),
           input('Cantidad','qty-'+i,item.qty,'number',{required:true,min:.001,step:.001}),
           input('Precio ($)','price-'+i,item.price,'number',{required:true,min:0,step:.01,readOnly:item.taxable===false&&Number(item.price)===0}),
           input('Descuento ($)','discount-'+i,item.discount,'number',{required:true,min:0,step:.01}));
          fields.append(block);
        }
      }else{
        const note=document.createElement('p');note.textContent='Esta factura permite editar vencimiento y notas.';
        fields.append(note);
      }
    }
    dialog.showModal();
  }

  function button(kind,row) {
    const action=document.createElement('button');
    action.type='button';
    action.textContent=kind==='services'?'Editar cita':'Editar factura';
    action.addEventListener('click',()=>open(kind,row));
    return action;
  }

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!current||saving)return;
    const {kind,row,owner:activeOwner}=current;
    if(activeOwner!==owner()){dialog.close();return;}
    const data=new FormData(form);
    const keys=kind==='services'?['title','date','time','duration','technician','zone','address','note']:['date','notes'];
    const changes=Object.fromEntries(keys.map(key=>[key,data.get(key)]));
    if(kind==='invoices'&&row.pricing&&row.items.length){
      const items=row.items.map((item,i)=>Object.fromEntries(['description','qty','price','discount'].map(key=>[key,data.get(key+'-'+i)])));
      if(items.some((item,i)=>item.description!==String(row.items[i].description)||['qty','price','discount'].some(key=>Number(item[key])!==Number(row.items[i][key]))))changes.items=items;
    }
    submit.disabled=saving=true;error.textContent='';
    try{
      const result=await query('nova_office_save',{p_owner:activeOwner,p_kind:kind,p_id:row.id,p_version:row.version,p_changes:changes});
      dialog.close();
      await reload();
      status.textContent=result?.changed?'Cambios guardados.':'El registro ya estaba actualizado.';
    }catch(e){error.textContent=e.message;}
    finally{submit.disabled=saving=false;}
  });
  document.getElementById('teamOfficeClose').addEventListener('click',()=>{if(!saving)dialog.close();});
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  return {button,close:()=>{if(dialog.open)dialog.close();}};
}
