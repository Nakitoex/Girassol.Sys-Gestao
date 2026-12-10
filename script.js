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

const key = 'girassol-separado-v5';

// ==========================================
// PRODUTOS INICIAIS
// ==========================================

const products = [
    [
        '4747',
        'FEIJAO CARIOCA KICALDO',
        10.99, 7.95, -7, 0,
        'ATACADAO S.A.'
    ],
    [
        '5691',
        'MORAN IOG PPA',
        5.49, 3.02, -2, 0,
        'PPA ATACADISTA LTDA'
    ],
    [
        '5273',
        'MACARRÃO CRISTAL ESPAGUETE SÊMOLA Nº 8',
        5.49, 3.10, -27, 0,
        'ATACADAO S.A.'
    ],
    [
        '5692',
        'Crist penne',
        6.49, 3.57, 4, 0,
        'ATACADAO S.A.'
    ],
    [
        '7896678401026',
        'TEMPE ALHO SAL',
        4.49, 2.47, 6, 3,
        'SATELITE COMERCIO DE ALIMENTOS LTDA'
    ],
    [
        '10000',
        'PASTILHA TIC TAC',
        4.49, 2.07, -46, 2,
        'BRASSOL BRASILIA ALIM. E SORVETES LTDA'
    ]
].map(([code, name, price, cost, stock, min, supplier], i) => ({
    id: i + 1,
    code,
    name,
    price,
    cost,
    stock,
    min,
    supplier
}));

// ==========================================
// FUNCIONÁRIOS
// ==========================================

const team = [
    'Paulo',
    'Ueidila',
    'Bruno',
    'Joao',
    'Guilherme',
    'Samantha',
    'Vanessa',
    'Aline',
    'Yasmin'
].map((name, i) => ({
    id: i + 1,
    name,
    role: [
        'Gerente geral',
        'Administrativo',
        'Repositor',
        'Estoquista',
        'Compras',
        'Caixa',
        'Caixa',
        'Atendimento',
        'Atendimento'
    ][i],
    shift: i === 6 || i === 7
        ? 'Tarde'
        : i === 0 || i === 3 || i === 8
            ? 'Integral'
            : 'Manhã'
}));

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

let page = 'dashboard';
let query = '';
let filter = 'all';
let offset = 0;
let cart = [];
let submit;
let timer;

const labels = {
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

function notify(t) {
    $('#toast').textContent = t;
    $('#toast').hidden = false;

    clearTimeout(timer);

    timer = setTimeout(() => {
        $('#toast').hidden = true;
    }, 3500);
}

function save(t) {
    try {
        localStorage.setItem(key, JSON.stringify(state));
        notify(t);
    } catch (e) {
        notify(t + ' (não persistido no navegador)');
    }
}

// ==========================================
// NAVEGAÇÃO
// ==========================================

function go(p) {
    page = p;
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

document.querySelectorAll('nav button').forEach(b => {
    b.onclick = () => go(b.dataset.page);
});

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

            btn(
                stock ? 'Movimentar' : 'Editar',
                stock ? 'move' : 'product',
                p.id
            )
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

        btn('Exportar CSV', 'export') +

        (
            page === 'products'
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
}

function fail(t) {
    $('#error').textContent = t;
    return false;
}

$('#cancel').onclick = () => {
    $('#modal').close();
};

$('#form').onsubmit = e => {
    e.preventDefault();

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

            save('Produto salvo.');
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

            log(p, t, before);

            save('Estoque atualizado.');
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

            save('Funcionário salvo.');
            render();
        }
    );
}

// ==========================================
// HISTÓRICO DE VENDAS
// ==========================================

function history() {
    return panel(
        'Histórico de vendas',

        table(
            [
                'Data',
                'Funcionário',
                'Pagamento',
                'Total'
            ],

            state.sales.map(s => [
                esc(s.date),
                esc(s.employee),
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

        'Registre vendas simuladas com baixa automática.'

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

                        <label>
                            Funcionário
                        </label>

                        <select id="cashier">

                            ${state.team.map(e => `

                                <option value="${e.id}">
                                    ${esc(e.name)}
                                </option>

                            `).join('')}

                        </select>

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

    ` + history();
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

    const e = state.team.find(
        x => x.id === Number($('#cashier').value)
    );

    if (!e) {
        return notify('Selecione um funcionário.');
    }

    const s = {
        date: new Date().toLocaleString('pt-BR'),
        employee: e.name,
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

    cart = [];

    save('Venda concluída.');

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

    ` + history();
}

// ==========================================
// RENDERIZAÇÃO DAS PÁGINAS
// ==========================================

function render() {
    const views = {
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
        $('#saleSearch').oninput = e => {
            query = e.target.value;

            saleResults();
        };

        saleResults();
        drawCart();
    }
}

// ==========================================
// IMPORTAÇÃO DO CATÁLOGO JSON
// ==========================================

$('#file').onchange = async e => {
    try {
        const a = JSON.parse(
            await e.target.files[0].text()
        );

        if (
            !Array.isArray(a) ||
            !a.length ||

            a.some(p =>
                !p ||
                typeof p.name !== 'string' ||
                p.code == null ||
                !Number.isFinite(Number(p.stock)) ||
                !Number.isFinite(Number(p.price))
            )
        ) {
            throw Error('Catálogo inválido.');
        }

        if (
            !confirm(
                'Substituir catálogo e reiniciar vendas e movimentações?'
            )
        ) {
            return;
        }

        state.products = a.map((p, i) => ({
            ...p,

            id: i + 1,
            code: String(p.code),
            stock: Number(p.stock),
            price: Number(p.price),
            cost: Number(p.cost) || 0,
            min: Number(p.min) || 0
        }));

        state.sales = [];
        state.moves = [];
        cart = [];

        save(
            num(a.length) + ' produtos importados.'
        );

        go('products');

    } catch (e) {
        notify('Não foi possível importar o catálogo.');

    } finally {
        $('#file').value = '';
    }
};

// ==========================================
// EXPORTAÇÃO DE RELATÓRIOS CSV
// ==========================================

function exportCSV() {
    const quote = x => '"' +

        String(x ?? '')
            .replace(
                /^[=+@-]/,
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

// ==========================================
// INICIALIZAÇÃO DO SISTEMA
// ==========================================

$('#date').textContent =
    new Date().toLocaleDateString('pt-BR');

go('dashboard');

$('#js-status').textContent =
    '● JavaScript conectado';
