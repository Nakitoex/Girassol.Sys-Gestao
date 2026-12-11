'use strict';
// Histórico por sessão, estado por módulo e proteção de rascunhos.
// Rotas hash funcionam no GitHub Pages sem configuração de servidor.
const navIcons = {home:'⌂',profile:'♙',schedule:'▦',attendance:'◷',dashboard:'▥',products:'▤',stock:'▣',sales:'⊞',team:'♧',suppliers:'▱',finance:'$'};
let navSession = null, navIndex = 0, routeCache = new Map(), rollingBack = false;
let collapsed = false;
const defaultRoute = () => session?.role === 'terminal' ? 'sales' : 'home';
function formSnapshot() { return JSON.stringify([...new FormData($('#form')).entries()]); }
function dirtyForm() { return $('#modal').open && modalBaseline !== null && formSnapshot() !== modalBaseline; }
function allowDiscardForm() { return !dirtyForm() || confirm('Existem alterações não salvas. Descartar?'); }
function allowLeave(p) {
    if (p === page) return true;
    if (!allowDiscardForm()) return false;
    if (page === 'sales' && cart.length && !confirm('Venda em andamento. Sair do módulo e manter o carrinho nesta sessão?')) return false;
    if ($('#modal').open) $('#modal').close();
    return true;
}
function rememberRoute() {
    if (!navSession) return;
    routeCache.set(page, {query, filter, offset, scroll:window.scrollY,
        payment:$('#payment')?.value, terminal:$('#sale-terminal')?.value});
}
function restoreSaleControls() {
    const draft = routeCache.get('sales');
    if (draft?.payment && $('#payment')) $('#payment').value = draft.payment;
    if (draft?.terminal && $('#sale-terminal')) $('#sale-terminal').value = draft.terminal;
}
// Preserva o pagamento e terminal selecionados mesmo em renderizações operacionais.
document.addEventListener('change', e => {
    if (page === 'sales' && ['payment','sale-terminal'].includes(e.target.id)) rememberRoute();
});
function animateEntry(el) {
    el.classList.remove('soft-enter');
    // Reiniciar a animação apenas em troca de tela; não a cada pesquisa ou venda.
    void el.offsetWidth;
    el.classList.add('soft-enter');
}
function refreshNav() {
    $('#breadcrumb').textContent = labels[page];
    $('#nav-back').disabled = navIndex === 0 || rollingBack;
    $('#nav-home').hidden = !canAccess('home');
    document.querySelectorAll('nav button').forEach(b => {
        const active = b.dataset.page === page;
        b.classList.toggle('active', active);
        if (active) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
    });
}
function applyRoute(p, animate = true) {
    page = p;
    const draft = routeCache.get(p) || {};
    query = draft.query || ''; filter = draft.filter || 'all'; offset = draft.offset || 0;
    $('#app').classList.toggle('pos-active', p === 'sales');
    refreshNav(); render();
    if (animate && p !== 'sales') animateEntry($('#content'));
    if (p !== 'sales') $('#content').focus({preventScroll:true});
    window.scrollTo(0, draft.scroll || 0);
}
function historyEntry(p, i) { return {girassolSession:navSession, index:i, route:p}; }
function startNavigation(p) {
    navSession = Date.now() + ':' + Math.random(); navIndex = 0; routeCache.clear(); rollingBack = false;
    window.history.replaceState(historyEntry(p,0),'','#'+p);
    applyRoute(p,false);
}
function endNavigation() { navSession = null; navIndex = 0; routeCache.clear(); rollingBack = false; }
function navigate(p) {
    if (!session || rollingBack) return false;
    if (!canAccess(p)) { notify('Acesso não permitido neste perfil.'); return false; }
    if (p === page) return true;
    if (!allowLeave(p)) return false;
    rememberRoute(); navIndex++;
    window.history.pushState(historyEntry(p,navIndex),'','#'+p);
    applyRoute(p);
    if (matchMedia('(max-width:730px)').matches) setCollapsed(true);
    return true;
}
function handleHistory() {
    if (!session) { setMode(location.hash === '#caixa' ? 'pos' : 'work'); return; }
    const entry = window.history.state;
    const p = location.hash.slice(1);
    if (rollingBack) { rollingBack=false; refreshNav(); return; }
    if (entry?.girassolSession === navSession && entry.route === p && Number.isInteger(entry.index)) {
        if (entry.index === navIndex && p === page) return;
        if (!canAccess(p) || !allowLeave(p)) {
            const delta = navIndex - entry.index;
            if (delta) { rollingBack=true; refreshNav(); window.history.go(delta); }
            else window.history.replaceState(historyEntry(page,navIndex),'','#'+page);
            return;
        }
        rememberRoute(); navIndex=entry.index; applyRoute(p); return;
    }
    // Hash manual, entrada de outra sessão ou URL sem estado: nunca restaura acesso antigo.
    if (!canAccess(p) || !allowLeave(p)) {
        window.history.replaceState(historyEntry(page,navIndex),'','#'+page);
        if (!canAccess(p)) notify('Acesso não permitido neste perfil.');
        return;
    }
    if (p !== page) { rememberRoute(); navIndex++; window.history.replaceState(historyEntry(p,navIndex),'','#'+p); applyRoute(p); }
    else window.history.replaceState(historyEntry(page,navIndex),'','#'+page);
}
window.addEventListener('popstate',handleHistory);
// popstate também cobre mudanças de fragmento nos navegadores atuais.
// beforeunload é uma proteção adicional, sujeita ao comportamento do navegador.
window.addEventListener('beforeunload', e => { if (session && (cart.length || dirtyForm())) { e.preventDefault(); e.returnValue=''; } });
$('#nav-back').onclick = () => { if (session && navIndex > 0 && !rollingBack) window.history.back(); };
$('#nav-home').onclick = () => navigate('home');
function setCollapsed(value) {
    collapsed = value;
    $('#app').classList.toggle('sidebar-collapsed',collapsed);
    for (const id of ['sidebar-toggle','mobile-menu']) $('#'+id).setAttribute('aria-expanded',String(!collapsed));
    $('#sidebar-toggle').setAttribute('aria-label',collapsed?'Expandir menu':'Recolher menu');
    $('#sidebar-toggle').title=collapsed?'Expandir menu':'Recolher menu';
}
$('#sidebar-toggle').onclick = $('#mobile-menu').onclick = () => setCollapsed(!collapsed);
