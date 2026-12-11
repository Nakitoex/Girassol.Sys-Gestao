'use strict';
// UI e sessão demonstrativas, mantidas somente em memória. Recarregar exige login.
// Não usar como autenticação real: qualquer pessoa pode inspecionar/alterar o JS.
const moduleInfo = {
    dashboard: ['Visão geral','Indicadores da operação','01'],
    products: ['Produtos','Consultar catálogo de mercadorias','02'],
    stock: ['Estoque','Entradas, saídas e conferência','03'],
    sales: ['Frente de caixa','Registrar vendas de demonstração','04'],
    team: ['Funcionários','Organizar a equipe e os turnos','05'],
    suppliers: ['Fornecedores','Consultar parceiros do mercado','06'],
    finance: ['Financeiro','Acompanhar resultados simulados','07'],
    profile: ['Meu perfil','Dados profissionais','08'],
    schedule: ['Minha escala','Consultar horários e folgas','09'],
    attendance: ['Meu ponto','Consultar registros ilustrativos','10']
};
let loginMode = 'work';
function employee() { return session && (session.role === 'terminal' ? {id:null,name:'Terminal '+session.terminal,role:'Caixa demonstrativo'} : state.team.find(e => e.id === session.employeeId)); }
function initials(name) { return String(name).split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase(); }
function scheduleFor(e) {
    // Horários meramente ilustrativos; não inferem presença real.
    return e.shift === 'Tarde' ? ['13:00','17:00','21:00'] : e.shift === 'Manhã' ? ['07:00','11:00','15:00'] : ['08:00','12:00','17:00'];
}
function setMode(mode) {
    loginMode = mode;
    const pos = mode === 'pos';
    $('#tab-work').setAttribute('aria-pressed', String(!pos));
    $('#tab-pos').setAttribute('aria-pressed', String(pos));
    $('#terminal-field').hidden = !pos;
    $('#terminal').required = pos;
    for (const id of ['username','password']) {
        $('#'+id+'-field').hidden = pos;
        $('#'+id).required = !pos;
        $('#'+id).disabled = pos;
    }
    $('#pos-notice').hidden = !pos;
    $('#login-title').textContent = pos ? 'Seu caixa, pronto para começar.' : 'Bem-vindo de volta.';
    $('#login-description').textContent = pos ? 'Informe somente o ID do terminal de demonstração.' : 'Acesse seu espaço de trabalho.';
    $('#login-submit').textContent = pos ? 'Entrar na frente de caixa' : 'Entrar no meu espaço';
    $('#login-error').textContent = '';
}
function buildNavigation() {
    const groups = [['MEU ESPAÇO',['home','profile','schedule','attendance']],['OPERAÇÃO',['dashboard','products','stock','sales']],['ADMINISTRAÇÃO',['team','suppliers','finance']]];
    $('#navigation').innerHTML = groups.map(([title,pages])=> {
        const allowed = pages.filter(canAccess);
        return allowed.length ? `<small>${title}</small>${allowed.map(p=>`<button type="button" data-page="${p}" title="${labels[p]}" aria-label="${labels[p]}"><span class="nav-icon" aria-hidden="true">${navIcons[p]}</span><span class="nav-label">${labels[p]}</span></button>`).join('')}` : '';
    }).join('');
    $('#navigation').querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.page));
}
function workspace() {
    const e = employee();
    const hours = scheduleFor(e);
    const modules = DEMO.roles[session.role].filter(p=>!['home','profile','schedule','attendance'].includes(p));
    const ordered = session.role === 'cashier' ? ['sales'] : session.role === 'stock' ? ['stock','products'] : modules;
    return `<div class="workspace-intro"><div><span class="eyebrow">SEU AMBIENTE DE TRABALHO</span><h1>Olá, ${esc(e.name.split(' ')[0])}.</h1><p>${esc(e.role)} · Mercado Girassol</p></div><div class="workspace-avatar" aria-label="Avatar ilustrativo">${esc(initials(e.name))}</div></div>
    <div class="workspace-jornada"><div><span class="eyebrow">MINHA JORNADA · EXEMPLO</span><h2>${esc(e.shift)}</h2><p>Horários ilustrativos, sem registro oficial.</p></div><div><small>Entrada prevista</small><strong>${hours[0]}</strong></div><div><small>Intervalo previsto</small><strong>${hours[1]}</strong></div><div><small>Saída prevista</small><strong>${hours[2]}</strong></div></div>
    <h2 class="section-label">Atividades</h2><div class="module-grid">${ordered.map((p,i)=>moduleTile(p,i===0)).join('')}</div>
    <h2 class="section-label">Meu espaço</h2><div class="module-grid personal-grid">${['profile','schedule','attendance'].map(p=>moduleTile(p,false)).join('')}</div>`;
}
function moduleTile(p,featured) {
    const [title,desc,no] = moduleInfo[p];
    return `<button type="button" class="module-tile ${featured?'featured':''}" data-action="go" data-id="${p}"><span class="tile-top"><span>${no} /</span><span aria-hidden="true">↗</span></span><strong>${title}</strong><span>${desc}</span></button>`;
}
function personalProfile() {
    const e=employee();
    return heading('Meu perfil','Informações profissionais de demonstração.')+panel('Identificação',`<div class="profile-detail"><div class="workspace-avatar">${esc(initials(e.name))}</div><div><h2>${esc(e.name)}</h2><p>${esc(e.role)}</p><p>Matrícula: MG-${String(e.id).padStart(3,'0')}</p><p>Turno: ${esc(e.shift)}</p><small>Avatar ilustrativo; foto real não cadastrada.</small></div></div>`);
}
function personalSchedule() {
    const e=employee(), h=scheduleFor(e);
    return heading('Minha escala','Exemplo de jornada, não uma escala oficial.')+panel('Horários ilustrativos',table(['Dia','Entrada','Intervalo','Saída'],['Segunda','Terça','Quarta','Quinta','Sexta'].map(d=>[d,...h]).concat([['Sábado','A definir','—','—'],['Domingo','A definir','—','—']])));
}
function personalAttendance() {
    return heading('Meu ponto','Consulta demonstrativa. Não registra ponto oficial.')+panel('Exemplo de histórico',table(['Dia','Evento','Horário'],[['Dia anterior (exemplo)','Entrada',scheduleFor(employee())[0]],['Dia anterior (exemplo)','Saída',scheduleFor(employee())[2]]]))+`<p class="notice">Nenhum registro real de ponto é coletado nesta versão.</p>`;
}
// Interface pronta para uma futura autenticação assíncrona (Django).
// A demo resolve imediatamente: nenhum atraso artificial é introduzido.
async function authenticateDemo() {
    if (loginMode === 'pos') {
        const terminal = $('#terminal').value.trim().toUpperCase();
        if (!DEMO.terminals.includes(terminal)) throw Error('ID de caixa inválido. Use CX-01 ou CX-02.');
        return {role:'terminal', employeeId:null, terminal};
    }
    const username = $('#username').value.trim().toLowerCase();
    const account = DEMO.accounts.find(a=>a.username===username || `mg-${String(a.employeeId).padStart(3,'0')}`===username);
    if (!account || $('#password').value !== DEMO.password || !state.team.some(e=>e.id===account.employeeId)) throw Error('Usuário ou senha de demonstração inválidos.');
    return {...account, terminal:null};
}
async function login(e) {
    e.preventDefault();
    if (session || $('#login-submit').disabled) return;
    const error = $('#login-error');
    const button = $('#login-submit');
    button.disabled = true; $('#login-loading').hidden = false;
    try {
        session = await authenticateDemo();
        $('#login-form').reset(); error.textContent='';
        $('#portal').hidden=true; $('#app').hidden=false;
        $('#header-name').textContent=employee().name;
        $('#header-avatar').textContent=initials(employee().name);
        buildNavigation();
        startNavigation(session.role === 'terminal' ? 'sales' : 'home');
        animateEntry($('#app'));
    } catch (err) { error.textContent=err.message; }
    finally { button.disabled=false; $('#login-loading').hidden=true; }
}
function logout() {
    if (!allowDiscardForm()) return;
    if (cart.length && !confirm('Existe uma venda não finalizada. Sair e descartar o carrinho?')) return;
    if ($('#modal').open) $('#modal').close();
    const wasTerminal = session?.role === 'terminal';
    session=null; cart=[]; submit=null; query=''; offset=0; filter='all';
    endNavigation();
    $('#toast').hidden=true; clearTimeout(timer);
    $('#content').innerHTML=''; $('#navigation').innerHTML=''; $('#app').hidden=true; $('#portal').hidden=false;
    $('#login-form').reset(); setMode(wasTerminal?'pos':'work');
    historyReplaceLogin(); animateEntry($('#portal'));
    $(wasTerminal?'#terminal':'#username').focus();
}
function historyReplaceLogin() { window.history.replaceState(null,'',loginMode==='pos'?'#caixa':'#login'); }
$('#tab-work').onclick=()=>{setMode('work');historyReplaceLogin();};
$('#tab-pos').onclick=()=>{setMode('pos');historyReplaceLogin();};
$('#login-form').onsubmit=login;
$('#logout').onclick=logout;
$('#brand-home').onclick=e=>{e.preventDefault();go(defaultRoute());};
$('#demo-accounts').innerHTML=DEMO.accounts.map(a=>`<div><strong>${a.username}</strong><span>MG-${String(a.employeeId).padStart(3,'0')}</span></div>`).join('')+`<p>Senha comum: <code>${DEMO.password}</code><br>Terminais: ${DEMO.terminals.join(', ')}</p>`;
setMode(location.hash==='#caixa'?'pos':'work');
$('#date').textContent=new Date().toLocaleDateString('pt-BR');
$('#js-status').textContent='● JavaScript conectado';
