'use strict';

// ==========================================
// MERCADO GIRASSOL - SISTEMA DE GESTÃO
// ==========================================

const $ = s => document.querySelector(s);

const esc = s => String(s ?? '').replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]
);

const money = n => Number(n).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

const num = n => Number(n).toLocaleString('pt-BR');

// Nova chave: a demonstração não carrega nem modifica dados da v0.1.0.
const key = 'girassol-demo-v020-alpha1';
const products = DEMO.products;
const team = DEMO.team;
let session = null;
const canAccess = p => !!session && DEMO.roles[session.role].includes(p);
const canAct = a => !!session && DEMO.actions[session.role].includes(a);

// ==========================================
// ARMAZENAMENTO LOCAL
// ==========================================

let state = {
    products,
    team,
    sales: [],
    moves: []
};

try {
    const saved = JSON.parse(localStorage.getItem(key));

    if (
        saved &&
        Object.keys(state).every(k => Array.isArray(saved[k]))
    ) {
        state = saved;
    }
} catch (e) {
    console.warn('Armazenamento local indisponível.');
}

let page = 'home';
let query = '';
let filter = 'all';
let offset = 0;
let cart = [];
let submit;
let timer;
let committedState = JSON.stringify(state); // Último estado confirmado no armazenamento.
let modalBaseline = null;

const labels = {
    home: 'Meu espaço', profile: 'Meu perfil', schedule: 'Minha escala', attendance: 'Meu ponto',
    dashboard: 'Visão geral',
    products: 'Produtos',
    stock: 'Estoque',
    sales: 'Frente de caixa',
    team: 'Funcionários',
    suppliers: 'Fornecedores',
    finance: 'Financeiro'
};

// ==========================================
// NOTIFICAÇÕES
// ==========================================

// Notificações de interface não são confirmações de gravação.
function notify(t, kind = 'info') {
    const toast = $('#toast');
    toast.replaceChildren();
    toast.dataset.kind = kind;
    if (kind === 'commit') {
        const mascot = document.createElement('img');
        mascot.src = 'assets/flower-smile.svg'; mascot.alt = ''; mascot.className = 'toast-mascot';
        toast.append(mascot);
    }
    const text = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = kind === 'commit' ? 'Alteração salva' : kind === 'error' ? 'Atenção' : 'Girassol';
    const message = document.createElement('span'); message.textContent = t;
    text.append(title, message); toast.append(text);
    if (kind === 'commit') {
        const spin = document.createElement('img');
        spin.src = 'assets/flower-spin.svg'; spin.alt = ''; spin.className = 'commit-spin';
        toast.append(spin);
    }
    // Cancela inclusive a saída anterior quando chega uma nova notificação.
    clearTimeout(timer);
    toast.classList.remove('toast-enter', 'toast-exit');
    toast.hidden = false;
    void toast.offsetWidth; // Reinicia a animação em notificações consecutivas.
    toast.classList.add('toast-enter');
    timer = setTimeout(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            toast.hidden = true;
            toast.classList.remove('toast-enter');
            return;
        }
        toast.classList.remove('toast-enter');
        toast.classList.add('toast-exit');
        // Lê a duração do CSS; permite ajustar a saída sem alterar o JS.
        const duration = getComputedStyle(toast).animationDuration.split(',')[0].trim();
        const exitMs = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
        timer = setTimeout(() => {
            toast.hidden = true;
            toast.classList.remove('toast-exit');
        }, Number.isFinite(exitMs) ? exitMs : 260);
    }, 3500);
}

// Uma operação de negócio = uma gravação; sem sucesso falso e sem no-op.
// A chave alpha.1 permanece para preservar os dados da demonstração existente.
function save(t) {
    const next = JSON.stringify(state);
    if (next === committedState) { notify('Nenhuma alteração para salvar.'); return true; }
    try {
        localStorage.setItem(key, next);
        committedState = next;
    } catch (e) {
        state = JSON.parse(committedState);
        // O callback do formulário pode referenciar objetos antigos; reabra para tentar novamente.
        if ($('#modal').open) $('#modal').close();
        render();
        notify('Não foi possível gravar. Alteração desfeita; tente novamente.', 'error');
        return false;
    }
    notify(t, 'commit');
    return true;
}

// ==========================================
// NAVEGAÇÃO
// ==========================================

function go(p) {
    if (!session) return;
    if (!canAccess(p)) { notify('Acesso não permitido neste perfil.'); p = 'home'; }
    page = p;
    window.history.replaceState(null, '', '#' + p);
    query = '';
    filter = 'all';
    offset = 0;

    $('#breadcrumb').textContent = labels[p];

    document.querySelectorAll('nav button').forEach(b => {
        b.classList.toggle(
            'active',
            b.dataset.page === p
        );
    });

    render();
}

// ==========================================
// COMPONENTES VISUAIS
// ==========================================

function btn(t, action, id = '', css = '') {
    return `
        <button
            type="button"
            class="${css}"
            data-action="${action}"
            data-id="${id}"
        >
            ${t}
        </button>
    `;
}

function heading(t, d, a = '') {
    return `
        <div class="heading">
            <div>
                <h1>${t}</h1>
                <p>${d}</p>
            </div>

            <div class="actions">
                ${a}
            </div>
        </div>
    `;
}

function metric(t, v, d) {
    return `
        <div class="metric">
            <small>${t}</small>
            <strong>${v}</strong>
            <small>${d}</small>
        </div>
    `;
}

function panel(t, b) {
    return `
        <article class="panel">
            <h2>${t}</h2>
            ${b}
        </article>
    `;
}

function table(h, rows) {
    if (!rows.length) {
        return `
            <div class="empty">
                Nenhum registro encontrado.
            </div>
        `;
    }

    return `
        <div class="scroll">
            <table>
                <thead>
                    <tr>
                        ${h.map(x => `
                            <th>${x}</th>
                        `).join('')}
                    </tr>
                </thead>

                <tbody>
                    ${rows.map(r => `
                        <tr>
                            ${r.map(c => `
                                <td>${c}</td>
                            `).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function status(p) {
    return p.stock < 0
        ? 'negative'
        : p.stock <= p.min
            ? 'low'
            : 'ok';
}

function badge(p) {
    const s = status(p);

    const situations = {
        ok: 'Regular',
        low: 'Reposição',
        negative: 'Negativo'
    };

    return `
        <span class="badge ${s}">
            ${situations[s]}
        </span>
    `;
}

function match(p) {
    return [
        p.name,
        p.code,
        p.ean,
        p.supplier
    ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase());
}

function listProducts(list, stock = false) {
    return table(
        [
            'Produto',
            'Código',
            'Preço',
            'Saldo',
            'Situação',
            'Ação'
        ],

        list.map(p => [
            esc(p.name),
            esc(p.code),
            money(p.price),
            num(p.stock),
            badge(p),

            canAct(stock ? 'move' : 'product') ? btn(stock ? 'Movimentar' : 'Editar', stock ? 'move' : 'product', p.id) : 'Consulta'
        ])
    );
}

function bar(t, n, max) {
    const percent = max ? 100 * n / max : 0;

    return `
        <div class="line">
            <span>${t}</span>
            <b>${num(n)}</b>
        </div>

        <div class="track">
            <i style="width: ${percent}%"></i>
        </div>
    `;
}

// ==========================================
// DASHBOARD
// ==========================================

function dashboard() {
    const a = state.products;
    const n = a.length;

    const neg = a.filter(
        p => status(p) === 'negative'
    ).length;

    const low = a.filter(
        p => status(p) === 'low'
    ).length;

    const ok = n - neg - low;

    const x = n ? 100 * ok / n : 0;
    const y = n ? 100 * (ok + low) / n : 0;

    return heading(
        'Visão geral',
        'Acompanhe os indicadores da operação.',
        btn('+ Nova venda', 'go', 'sales', 'primary')
    ) + `

        <div class="hero">
            <small>CENTRAL DE OPERAÇÕES</small>

            <h2>
                Bem-vindo ao Mercado Girassol.
            </h2>

            <p>
                Gestão de estoque, vendas e pessoas
                em um único ambiente.
            </p>

            ${btn(
                'Explorar catálogo →',
                'go',
                'products'
            )}
        </div>

        <div class="metrics">

            ${metric(
                'Produtos cadastrados',
                num(n),
                'Catálogo atual'
            )}

            ${metric(
                'Estoque positivo a custo',
                money(
                    a.reduce(
                        (s, p) =>
                            s + Math.max(0, p.stock) * p.cost,
                        0
                    )
                ),
                'Valor do inventário'
            )}

            ${metric(
                'Estoque negativo',
                num(neg),
                'Revisão necessária'
            )}

            ${metric(
                'Funcionários',
                state.team.length,
                'Equipe cadastrada'
            )}

        </div>

        <div class="grid">

            ${panel(
                'Resumo operacional',
                bar('Regular', ok, n) +
                bar('Reposição', low, n) +
                bar('Negativo', neg, n)
            )}

            ${panel(
                'Saúde do estoque',
                `
                    <div class="donut" style="
                        background: conic-gradient(
                            #36775a 0% ${x}%,
                            #efc75e ${x}% ${y}%,
                            #ce7575 ${y}% 100%
                        )
                    ">
                        <div>
                            <b>${num(n)}</b>
                            <small>Produtos</small>
                        </div>
                    </div>

                    <div class="legend line">
                        <span>Regular</span>
                        <b>${ok}</b>
                    </div>

                    <div class="legend line">
                        <span>Reposição</span>
                        <b>${low}</b>
                    </div>

                    <div class="legend line">
                        <span>Negativo</span>
                        <b>${neg}</b>
                    </div>
                `
            )}

        </div>

    ` + panel(
        'Alertas prioritários',

        listProducts(
            a.filter(p => status(p) !== 'ok')
                .sort((a, b) => a.stock - b.stock)
                .slice(0, 5),

            true
        )
    );
}

// ==========================================
// CATÁLOGO DE PRODUTOS
// ==========================================

function catalog() {
    return heading(
        labels[page],
        'Consulte e gerencie os registros.',

        (canAct('export') ? btn('Exportar CSV', 'export') : '') +

        (
            page === 'products' && canAct('product')
                ? btn('Importar catálogo', 'import') +
                  btn('+ Produto', 'product', '', 'primary')
                : ''
        )

    ) + `

        <div class="panel">
            <div class="toolbar">

                <input
                    id="search"
                    placeholder="Pesquisar nome ou código"
                    value="${esc(query)}"
                >

                <select id="filter">
                    <option value="all">
                        Todos os saldos
                    </option>

                    <option value="ok">
                        Regular
                    </option>

                    <option value="low">
                        Reposição
                    </option>

                    <option value="negative">
                        Negativo
                    </option>
                </select>

            </div>

            <div id="results"></div>
        </div>

    ` + (
        page === 'stock'

            ? panel(
                'Movimentações',

                table(
                    [
                        'Data',
                        'Produto',
                        'Operação',
                        'Anterior',
                        'Atual'
                    ],

                    state.moves.map(m => [
                        esc(m.date),
                        esc(m.name),
                        esc(m.type),
                        num(m.before),
                        num(m.after)
                    ])
                )
            )

            : ''
    );
}

// ==========================================
// PESQUISA E PAGINAÇÃO
// ==========================================

function updateCatalog() {
    const a = state.products.filter(p =>
        match(p) &&
        (filter === 'all' || status(p) === filter)
    );

    const max = Math.max(
        0,
        Math.ceil(a.length / 12) - 1
    );

    offset = Math.max(
        0,
        Math.min(offset, max)
    );

    $('#results').innerHTML = listProducts(
        a.slice(
            offset * 12,
            offset * 12 + 12
        ),
        page === 'stock'
    ) + `

        <div class="line pager">

            <span>
                ${num(a.length)} produtos ·
                ${offset + 1}/${max + 1}
            </span>

            <div>
                <button
                    data-action="prev"
                    ${offset === 0 ? 'disabled' : ''}
                >
                    Anterior
                </button>

                <button
                    data-action="next"
                    ${offset === max ? 'disabled' : ''}
                >
                    Próxima
                </button>
            </div>

        </div>
    `;
}

// ==========================================
// FORMULÁRIOS
// ==========================================

function field(
    label,
    name,
    value = '',
    type = 'text',
    required = true
) {
    return `
        <div class="field">

            <label for="f-${name}">
                ${label}
            </label>

            <input
                id="f-${name}"
                name="${name}"
                type="${type}"
                value="${esc(value)}"
                ${type === 'number' ? 'step="any"' : ''}
                ${required ? 'required' : ''}
            >

        </div>
    `;
}

function select(label, name, options) {
    return `
        <div class="field">

            <label for="f-${name}">
                ${label}
            </label>

            <select
                id="f-${name}"
                name="${name}"
            >
                ${options.map(o => `
                    <option>
                        ${esc(o)}
                    </option>
                `).join('')}
            </select>

        </div>
    `;
}

function modal(t, fields, fn) {
    $('#modal-title').textContent = t;
    $('#fields').innerHTML = fields;
    $('#error').textContent = '';

    submit = fn;

    $('#modal').showModal();
    modalBaseline = formSnapshot();
}

function fail(t) {
    $('#error').textContent = t;
    return false;
}

$('#cancel').onclick = () => { if (allowDiscardForm()) $('#modal').close(); };
$('#modal').addEventListener('cancel', e => { if (!allowDiscardForm()) e.preventDefault(); });
$('#modal').addEventListener('close', () => { if (!$('#modal').open) { modalBaseline = null; submit = null; } });

$('#form').onsubmit = e => {
    e.preventDefault();

    if (!session || typeof submit !== 'function') return;
    if (submit(new FormData(e.target)) !== false) {
        $('#modal').close();
    }
};

function nextId(a) {
    return a.reduce(
        (m, x) => Math.max(m, x.id),
        0
    ) + 1;
}

// ==========================================
// HISTÓRICO DE MOVIMENTAÇÕES
// ==========================================

function log(p, type, before) {
    state.moves.unshift({
        date: new Date().toLocaleString('pt-BR'),
        employee: employee()?.name || 'Demo',
        productId: p.id,
        name: p.name,
        type,
        before,
        after: p.stock
    });
}

// ==========================================
// CADASTRO E EDIÇÃO DE PRODUTOS
// ==========================================

function editProduct(id) {
    const p = state.products.find(
        x => x.id === id
    );

    const v = p || {
        name: '',
        code: '',
        price: 0,
        cost: 0,
        stock: 0,
        min: 0,
        supplier: ''
    };

    modal(
        p ? 'Editar produto' : 'Cadastrar produto',

        field('Nome', 'name', v.name) +
        field('Código', 'code', v.code) +
        field('Preço', 'price', v.price, 'number') +
        field('Custo', 'cost', v.cost, 'number') +
        field('Estoque', 'stock', v.stock, 'number') +
        field('Estoque mínimo', 'min', v.min, 'number') +
        field(
            'Fornecedor',
            'supplier',
            v.supplier,
            'text',
            false
        ),

        d => {
            const x = Object.fromEntries(d);

            x.name = x.name.trim();
            x.code = x.code.trim();

            [
                'price',
                'cost',
                'stock',
                'min'
            ].forEach(k => {
                x[k] = Number(x[k]);
            });

            if (
                !x.name ||
                !x.code ||

                ['price', 'cost', 'min'].some(
                    k => x[k] < 0 ||
                    !Number.isFinite(x[k])
                ) ||

                !Number.isFinite(x.stock) ||

                state.products.some(
                    y => y.id !== id &&
                    y.code === x.code
                )
            ) {
                return fail(
                    'Verifique os valores e o código único.'
                );
            }

            if (p) {
                const before = p.stock;

                Object.assign(p, x);

                if (before !== p.stock) {
                    log(p, 'Edição', before);
                }

            } else {
                state.products.push({
                    ...x,
                    id: nextId(state.products)
                });
            }

            if (!save('Produto salvo.')) return false;
            render();
        }
    );
}

// ==========================================
// CONTROLE DE ESTOQUE
// ==========================================

function move(id) {
    const p = state.products.find(
        x => x.id === id
    );

    if (!p) {
        return;
    }

    modal(
        'Movimentar: ' + p.name,

        select(
            'Operação',
            'type',
            [
                'Entrada',
                'Saída',
                'Ajuste'
            ]
        ) +

        field(
            'Quantidade ou novo saldo',
            'qty',
            1,
            'number'
        ),

        d => {
            const q = Number(d.get('qty'));
            const t = d.get('type');
            const before = p.stock;

            if (
                !Number.isFinite(q) ||

                (t !== 'Ajuste' && q <= 0) ||

                (t === 'Saída' && q > before)
            ) {
                return fail(
                    'Quantidade inválida ou estoque insuficiente.'
                );
            }

            p.stock = t === 'Entrada'
                ? before + q
                : t === 'Saída'
                    ? before - q
                    : q;

            if (p.stock !== before) log(p, t, before);

            if (!save('Estoque atualizado.')) return false;
            render();
        }
    );
}

// ==========================================
// GESTÃO DE FUNCIONÁRIOS
// ==========================================

function employees() {
    return heading(
        'Funcionários',

        'Cargos e turnos demonstrativos.',

        btn(
            '+ Funcionário',
            'employee',
            '',
            'primary'
        )

    ) + `

        <div class="team">

            ${state.team.map(e => `

                <article class="employee">

                    <div class="initial">
                        ${esc(
                            e.name
                                .slice(0, 2)
                                .toUpperCase()
                        )}
                    </div>

                    <h3>${esc(e.name)}</h3>

                    <small>
                        MG-${String(e.id).padStart(3, '0')}
                    </small>

                    <p>
                        ${esc(e.role)}
                    </p>

                    <p>
                        Turno: ${esc(e.shift)}
                    </p>

                    ${btn(
                        'Editar cadastro',
                        'employee',
                        e.id
                    )}

                </article>

            `).join('')}

        </div>
    `;
}

function editEmployee(id) {
    const e = state.team.find(
        x => x.id === id
    );

    const v = e || {};

    modal(
        e ? 'Editar funcionário' : 'Novo funcionário',

        field('Nome', 'name', v.name) +
        field('Cargo', 'role', v.role) +
        field('Turno', 'shift', v.shift),

        d => {
            const x = Object.fromEntries(d);

            if (
                Object.values(x).some(
                    s => !s.trim()
                )
            ) {
                return fail('Preencha os campos.');
            }

            if (e) {
                Object.assign(e, x);
            } else {
                state.team.push({
                    ...x,
                    id: nextId(state.team)
                });
            }

            if (!save('Funcionário salvo.')) return false;
            render();
        }
    );
}

// ==========================================
// HISTÓRICO DE VENDAS
// ==========================================

function salesHistory() {
    return panel(
        'Histórico de vendas',

        table(
            [
                'Data',
                'Funcionário',
                'Pagamento',
                'Total'
            ],

            state.sales.filter(s => session.role !== 'cashier' || s.employeeId === session.employeeId).map(s => [
                esc(s.date),
                esc(session.role === 'terminal' ? 'Terminal ' + s.terminal : s.employee),
                esc(s.payment),
                money(s.total)
            ])
        )
    );
}

// ==========================================
// FRENTE DE CAIXA
// ==========================================

function sales() {
    return heading(
        'Frente de caixa',

        'Venda simulada · ' + esc(session.terminal || 'Terminal não selecionado') + ' · ' + esc(employee().name)

    ) + `

        <div class="grid">

            ${panel(
                'Selecionar produtos',

                `
                    <div class="toolbar">

                        <input
                            id="saleSearch"
                            placeholder="Pesquisar produto"
                            value="${esc(query)}"
                        >

                    </div>

                    <div id="saleResults"></div>
                `
            )}

            ${panel(
                'Carrinho',

                `
                    <div id="cart"></div>

                    <div class="field">

                        <label>Operador autenticado</label>
                        <strong>${esc(employee().name)}</strong>
                        ${session.terminal ? `<small>Terminal: ${esc(session.terminal)}</small>` : `<label for="sale-terminal">ID do caixa</label><select id="sale-terminal"><option value="">Selecione um terminal</option>${DEMO.terminals.map(t=>`<option>${t}</option>`).join('')}</select>`}
                    </div>

                    <div class="field">

                        <label>
                            Pagamento
                        </label>

                        <select id="payment">
                            <option>Pix</option>
                            <option>Dinheiro</option>
                            <option>Cartão</option>
                        </select>

                    </div>

                    ${btn(
                        'Finalizar venda',
                        'finish',
                        '',
                        'primary'
                    )}
                `
            )}

        </div>

    ` + salesHistory();
}

function saleResults() {
    $('#saleResults').innerHTML = table(
        [
            'Produto',
            'Preço',
            'Saldo',
            'Ação'
        ],

        state.products.filter(p =>
            match(p) &&
            p.stock >= 1 &&
            p.price > 0

        ).slice(0, 12).map(p => [

            esc(p.name),
            money(p.price),
            num(p.stock),

            btn(
                '+ Adicionar',
                'add',
                p.id
            )

        ])
    );
}

// ==========================================
// CARRINHO DE COMPRAS
// ==========================================

function add(id) {
    const p = state.products.find(
        x => x.id === id
    );

    const i = cart.find(
        x => x.id === id
    );

    if (
        !p ||
        p.stock < (i?.qty || 0) + 1
    ) {
        return notify('Estoque insuficiente.');
    }

    if (i) {
        i.qty++;
    } else {
        cart.push({
            id,
            qty: 1
        });
    }

    drawCart();
}

function remove(id) {
    const i = cart.find(
        x => x.id === id
    );

    if (i) {
        i.qty--;
    }

    cart = cart.filter(
        x => x.qty > 0
    );

    drawCart();
}

function total() {
    return cart.reduce(
        (s, i) => s + Math.round(

            state.products.find(
                p => p.id === i.id
            ).price * 100

        ) * i.qty,

        0

    ) / 100;
}

function drawCart() {
    $('#cart').innerHTML = (

        cart.map(i => {

            const p = state.products.find(
                x => x.id === i.id
            );

            return `

                <div class="cartrow line">

                    <div>
                        ${esc(p.name)}

                        <br>

                        <b>
                            ${money(p.price * i.qty)}
                        </b>
                    </div>

                    <div>

                        ${btn('−', 'remove', i.id)}

                        ${i.qty}

                        ${btn('+', 'add', i.id)}

                    </div>

                </div>

            `;

        }).join('') ||

        '<p class="empty">Carrinho vazio.</p>'

    ) + `

        <p class="total">
            ${money(total())}
        </p>

    `;
}

// ==========================================
// FINALIZAÇÃO DA VENDA
// ==========================================

function finish() {
    if (!cart.length) {
        return notify('Adicione produtos.');
    }

    if (
        cart.some(i => !state.products.some(p =>
            p.id === i.id &&
            p.stock >= i.qty &&
            p.price > 0
        ))
    ) {
        return notify('Verifique o estoque.');
    }

    const e = employee();
    const terminal = session.terminal || $('#sale-terminal')?.value;
    if (!DEMO.terminals.includes(terminal)) return notify('Selecione um terminal de caixa.');

    if (!e) {
        return notify('Selecione um funcionário.');
    }

    const s = {
        date: new Date().toLocaleString('pt-BR'),
        employee: e.name,
        employeeId: e.id,
        terminal,
        items: cart.map(i=>{const p=state.products.find(x=>x.id===i.id);return {productId:p.id, name:p.name, qty:i.qty, price:p.price, cost:p.cost};}),
        payment: $('#payment').value,
        total: total(),
        cost: 0
    };

    cart.forEach(i => {
        const p = state.products.find(
            x => x.id === i.id
        );

        const before = p.stock;

        s.cost += p.cost * i.qty;

        p.stock -= i.qty;

        log(p, 'Venda', before);
    });

    state.sales.unshift(s);

    if (!save('Venda concluída.')) return;
    cart = [];

    render();
}

// ==========================================
// FORNECEDORES
// ==========================================

function suppliers() {
    const m = new Map();

    state.products.forEach(p => {
        const s = p.supplier || 'Não informado';

        m.set(
            s,
            (m.get(s) || 0) + 1
        );
    });

    return heading(
        'Fornecedores',

        'Empresas vinculadas ao catálogo.'

    ) + panel(
        'Rede de fornecedores',

        table(
            [
                'Fornecedor',
                'Produtos'
            ],

            [...m].map(([s, n]) => [
                esc(s),
                n
            ])
        )
    );
}

// ==========================================
// GESTÃO FINANCEIRA
// ==========================================

function finance() {
    const r = state.sales.reduce(
        (s, x) => s + x.total,
        0
    );

    const c = state.sales.reduce(
        (s, x) => s + x.cost,
        0
    );

    return heading(
        'Financeiro',

        'Resultados das vendas simuladas.'

    ) + `

        <div class="metrics">

            ${metric(
                'Receita bruta',
                money(r),
                'Vendas'
            )}

            ${metric(
                'Custo',
                money(c),
                'Mercadorias'
            )}

            ${metric(
                'Lucro bruto',
                money(r - c),
                'Receita menos custo'
            )}

            ${metric(
                'Ticket médio',

                money(
                    state.sales.length
                        ? r / state.sales.length
                        : 0
                ),

                'Por venda'
            )}

        </div>

    ` + salesHistory();
}

// ==========================================
// RENDERIZAÇÃO DAS PÁGINAS
// ==========================================

function render() {
    if (!canAccess(page)) return;
    const views = {
        home: workspace, profile: personalProfile, schedule: personalSchedule, attendance: personalAttendance,
        dashboard,
        products: catalog,
        stock: catalog,
        team: employees,
        sales,
        suppliers,
        finance
    };

    $('#content').innerHTML = views[page]();

    if (
        page === 'products' ||
        page === 'stock'
    ) {
        $('#filter').value = filter;

        $('#search').oninput = e => {
            query = e.target.value;
            offset = 0;

            updateCatalog();
        };

        $('#filter').onchange = e => {
            filter = e.target.value;
            offset = 0;

            updateCatalog();
        };

        updateCatalog();
    }

    if (page === 'sales') {
        $('#saleSearch').addEventListener('keydown', e=>{
            if (e.key !== 'Enter') return;
            e.preventDefault();
            const code=e.target.value.trim();
            const p=state.products.find(p=>code && (p.code===code || String(p.ean||'').split(',').map(x=>x.trim()).includes(code)));
            if (p && p.price>0) {add(p.id);e.target.select();}
            else notify('Código não encontrado.');
        });
        $('#saleSearch').oninput = e => {
            query = e.target.value;

            saleResults();
        };

        saleResults();
        drawCart();
        $('#saleSearch').focus();
    }
}

// ==========================================
// IMPORTAÇÃO DO CATÁLOGO JSON
// ==========================================

// Importação apenas aditiva: não sobrescreve saldos ou apaga histórico.
$('#file').onchange = async e => {
    const current = session;
    try {
        if (!canAct('import') || !e.target.files.length) return;
        const a = JSON.parse(await e.target.files[0].text());
        if (session !== current || !canAct('import')) return;
        const seen = new Set(state.products.map(p=>p.code));
        let id = nextId(state.products);
        if (!Array.isArray(a) || !a.length) throw Error('Catálogo vazio ou inválido.');
        const additions = [];
        for (const p of a) {
            if (!p || typeof p.name !== 'string' || !p.name.trim() || p.code == null || !String(p.code).trim() || !['stock','price','cost','min'].every(k=>p[k] !== null && p[k] !== '' && Number.isFinite(Number(p[k]))) || ['price','cost','min'].some(k=>Number(p[k])<0)) throw Error('Registro inválido.');
            const code=String(p.code).trim();
            if (seen.has(code)) continue;
            seen.add(code);
            additions.push({id:id++,code,name:p.name.trim(),ean:String(p.ean||''),stock:Number(p.stock),price:Number(p.price),cost:Number(p.cost),min:Number(p.min),supplier:String(p.supplier||'')});
        }
        if (!additions.length) return notify('Nenhum código novo para importar.');
        if (!confirm(`Adicionar ${additions.length} produtos novos? Códigos existentes serão ignorados.`)) return;
        state.products.push(...additions);
        save(`${additions.length} produtos adicionados; histórico preservado.`);
        go('products');
    } catch (e) { notify('Não foi possível importar: '+e.message); }
    finally { $('#file').value=''; }
};

// ==========================================
// EXPORTAÇÃO DE RELATÓRIOS CSV
// ==========================================

function exportCSV() {
    const quote = x => '"' +

        String(x ?? '')
            .replace(
                /^[\s]*[=+@-]|^[\t\r\n]/,
                m => typeof x === 'number'
                    ? m
                    : "'" + m
            )
            .replace(/"/g, '""')

        + '"';

    const rows = [
        [
            'Código',
            'Produto',
            'Preço',
            'Custo',
            'Estoque',
            'Fornecedor'
        ],

        ...state.products.map(p => [
            p.code,
            p.name,
            p.price,
            p.cost,
            p.stock,
            p.supplier
        ])
    ];

    const url = URL.createObjectURL(
        new Blob(
            [
                '\uFEFF' +
                rows.map(r =>
                    r.map(quote).join(';')
                ).join('\n')
            ],

            {
                type: 'text/csv;charset=utf-8'
            }
        )
    );

    const a = document.createElement('a');

    a.href = url;
    a.download = 'estoque-girassol.csv';

    a.click();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}

// ==========================================
// EVENTOS E CONEXÃO DOS BOTÕES
// ==========================================

document.addEventListener('click', e => {
    const b = e.target.closest(
        'button[data-action]'
    );

    if (!b || b.disabled) {
        return;
    }

    if (!session) return;
    const action = b.dataset.action;
    if (!['go','prev','next'].includes(action) && !canAct(action)) return notify('Operação não permitida neste perfil.');
    const raw = b.dataset.id;

    const id = raw
        ? Number(raw)
        : undefined;

    switch (b.dataset.action) {

        case 'go':
            go(raw);
            break;

        case 'product':
            editProduct(id);
            break;

        case 'move':
            move(id);
            break;

        case 'employee':
            editEmployee(id);
            break;

        case 'prev':
            offset--;
            updateCatalog();
            break;

        case 'next':
            offset++;
            updateCatalog();
            break;

        case 'add':
            add(id);
            break;

        case 'remove':
            remove(id);
            break;

        case 'finish':
            finish();
            break;

        case 'import':
            $('#file').click();
            break;

        case 'export':
            exportCSV();
            break;
    }
});

// Inicialização do portal em portal.js.
