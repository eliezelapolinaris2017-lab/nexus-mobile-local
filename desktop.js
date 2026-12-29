// Nova Cloud Desktop Full — presentation layer only.
// All navigation, auth, CRUD, PDF and sync continue through the existing app.
const GROUPS = [
  ['General', [['mDashboard','Inicio'], ['mRecords','Búsqueda global'], ['mAlerts','Notificaciones']]],
  ['Operaciones', [['mAgenda','Agenda'], ['mServices','Órdenes de servicio'], ['mClients','Clientes'], ['mFollowups','Mantenimientos'], ['mField','Equipos e informes']]],
  ['Comercial', [['mInvoices','Facturas'], ['mReceivable','Cobros y balances'], ['mQuotes','Cotizaciones'], ['mContracts','Contratos'], ['mCatalog','Catálogo']]],
  ['Administración', [['mFinance','Finanzas e inventario'], ['mStripeReconciliation','Conciliación Stripe'], ['mTeam','Equipo y permisos'], ['mCustomerAccess','Portal de clientes'], ['mHistory','Historial']]],
  ['Centro técnico', [['mHvac','Códigos HVAC'], ['mRefrigerants','Refrigerantes'], ['mSync','Configuración']]]
];
const get = id => document.getElementById(id);
const node = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
};
function sourceIcon(target) {
  // Copy the existing brand-approved icons, never data or event listeners.
  const src = document.querySelector('.mobile-tabs [data-tab="'+target+'"] svg')
    || document.querySelector('#mMore [data-tab="'+target+'"] svg')
    || document.querySelector('#mDashboard [data-tab="'+target+'"] svg');
  if (src) return src.cloneNode(true);
  return node('span','desktop-icon-fallback','•');
}
function navButton(target, text, className='') {
  const b = node('button','desktop-nav-button '+className);
  b.type = 'button';
  b.dataset.tab = target;
  b.append(sourceIcon(target),node('span','desktop-nav-label',text));
  return b;
}
export function setupDesktop() {
  const app = get('mobileApp');
  const header = app?.querySelector('.nova-header-actions');
  const intro = get('mDashboard')?.querySelector('.nova-intro h2');
  const kicker = app?.querySelector('.nova-kicker');
  if (!app || !header || !intro || !kicker || app.dataset.desktopInitialized) return;
  app.dataset.desktopInitialized='true';
  const originalTitle = intro.innerHTML, originalKicker = kicker.textContent;
  const wide = window.matchMedia('(min-width: 1080px)');
  let mode = new URLSearchParams(location.search).get('desktop') === '0' ? 'mobile' : 'auto';
  let side = null, observer = null;
  const modeButton = node('button','desktop-mode-toggle','Vista móvil');
  modeButton.type='button';
  modeButton.addEventListener('click',()=>{
    mode=side?'mobile':'auto';
    const url=new URL(location.href);
    url.searchParams.set('desktop',mode==='mobile'?'0':'1');
    history.replaceState(history.state,'',url);
    apply();
  });
  const updateSelected=()=>{
    if (!side) return;
    const current=app.querySelector('.mobile-view.active')?.id;
    side.querySelectorAll('[data-tab]').forEach(b=>{
      const active=b.dataset.tab===current;
      b.classList.toggle('active',active);
      if(active)b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
  };
  function attach(){
    side=node('aside','desktop-sidebar');
    side.setAttribute('aria-label','Menú de Nova Cloud Desktop');
    const logo=node('div','desktop-brand');
    const image=node('img');image.src='nova-icon-180.png';image.alt='';image.width=40;image.height=40;
    const brandText=node('div','desktop-brand-text');
    brandText.append(node('strong','','Nova Cloud'),node('small','','Desktop Full'));
    logo.append(image,brandText);
    const action=navButton('mInvoice','Nueva factura','desktop-new-invoice');
    const nav=node('nav','desktop-nav');
    nav.setAttribute('aria-label','Módulos de escritorio');
    for(const [name,items] of GROUPS){
      const group=node('div','desktop-nav-group');
      group.append(node('div','desktop-nav-heading',name));
      for(const [target,label] of items){
        if(get(target)?.classList.contains('mobile-view'))group.append(navButton(target,label));
      }
      nav.append(group);
    }
    side.append(logo,action,nav);
    app.prepend(side);
    intro.textContent='Resumen de operación';
    kicker.textContent='Nova Cloud · Desktop Full';
    observer=new MutationObserver(updateSelected);
    app.querySelectorAll('.mobile-view').forEach(v=>observer.observe(v,{attributes:true,attributeFilter:['class']}));
    updateSelected();
  }
  function detach(){
    observer?.disconnect();observer=null;
    side?.remove();side=null;
    intro.innerHTML=originalTitle;kicker.textContent=originalKicker;
  }
  function apply(){
    const enabled=wide.matches&&mode!=='mobile';
    if(enabled&&!side)attach();
    if(!enabled&&side)detach();
    document.documentElement.classList.toggle('nova-desktop',enabled);
    if(wide.matches){
      if(!modeButton.isConnected)header.prepend(modeButton);
      modeButton.textContent=enabled?'Vista móvil':'Vista escritorio';
      modeButton.setAttribute('aria-label',modeButton.textContent);
    }else modeButton.remove();
    updateSelected();
  }
  wide.addEventListener('change',apply);
  apply();
}
