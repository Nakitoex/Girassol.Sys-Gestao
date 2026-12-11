'use strict';
// Somente DEMO: contas, permissões e terminais visíveis ao navegador.
// Em produção, substituir por autenticação, autorização e cadastro no Django.
const DEMO = {
    version: '0.2.0-alpha.2',
    terminals: ['CX-01', 'CX-02'],
    accounts: [
        { username: 'dono', employeeId: 1, role: 'owner' },
        { username: 'gerente', employeeId: 2, role: 'manager' },
        { username: 'caixa', employeeId: 3, role: 'cashier' },
        { username: 'estoque', employeeId: 4, role: 'stock' }
    ],
    password: 'girassol123',
    roles: {
        terminal: ['sales'],
        owner: ['home','profile','schedule','attendance','dashboard','products','stock','sales','team','suppliers','finance'],
        manager: ['home','profile','schedule','attendance','dashboard','products','stock','sales','team','suppliers','finance'],
        cashier: ['home','profile','schedule','attendance','sales'],
        stock: ['home','profile','schedule','attendance','products','stock']
    },
    // Permissões de ação independentes da visibilidade de páginas.
    actions: {
        terminal: ['add','remove','finish'],
        owner: ['product','move','employee','import','export','add','remove','finish'],
        manager: ['product','move','employee','import','export','add','remove','finish'],
        cashier: ['add','remove','finish'],
        stock: ['move']
    },
    products: [
        ['1001','Arroz tipo 1 · 5 kg',24.90,18.00,32,10,'Fornecedor Demo A'],
        ['1002','Feijão carioca · 1 kg',8.49,5.20,4,8,'Fornecedor Demo A'],
        ['1003','Café torrado · 500 g',29.90,21.00,18,5,'Fornecedor Demo B'],
        ['1004','Leite integral · 1 L',5.99,4.10,0,12,'Fornecedor Demo C'],
        ['1005','Macarrão · 500 g',4.79,3.00,24,8,'Fornecedor Demo A'],
        ['1006','Sabão em barra · 5 un',12.90,8.20,-3,5,'Fornecedor Demo D'],
        ['1007','Óleo de soja · 900 ml',7.99,5.70,40,10,'Fornecedor Demo A'],
        ['1008','Biscoito de aveia · 150 g',4.50,2.80,15,5,'Fornecedor Demo B']
    ].map(([code,name,price,cost,stock,min,supplier],i)=>({id:i+1,code,name,price,cost,stock,min,supplier})),
    team: [
        {id:1,name:'Rafael Silva',role:'Proprietário',shift:'Integral'},
        {id:2,name:'Mariana Costa',role:'Gerente',shift:'Integral'},
        {id:3,name:'Ana Martins',role:'Operadora de caixa',shift:'Manhã'},
        {id:4,name:'Lucas Almeida',role:'Estoquista',shift:'Tarde'}
    ]
};
