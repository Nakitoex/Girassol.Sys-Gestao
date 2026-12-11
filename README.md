# 🌻 Sys.Girassol — v0.2.0-alpha.1

**Status:** demonstração funcional, sem backend. Não utilizar na operação real.

Portal de colaboradores e acesso rápido ao caixa, com identidade visual própria do Mercado Girassol. Esta edição deriva da pre-release 0.1.0, mantém a lógica de produtos, estoque, funcionários, vendas, fornecedores e financeiro, e usa exclusivamente dados fictícios. Não altera o catálogo nem o armazenamento da versão anterior.

## Executar no Windows

1. Extraia o ZIP para uma pasta nova (não sobrescreva a versão 0.1.0).
2. Abra a pasta `girassol-demo` no VS Code.
3. No terminal integrado, rode:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Se `py` não estiver instalado, utilize `python` no lugar dele. Abra `http://127.0.0.1:8000/` no navegador. O atalho de terminal é `http://127.0.0.1:8000/#caixa`. Use Ctrl+C para encerrar. Também pode usar Live Server no VS Code. Mantenha sempre a mesma origem (endereço e porta), pois os dados ficam vinculados a ela. Não use o servidor de desenvolvimento em produção. A abertura direta por `file://` não é recomendada, pois a persistência varia entre navegadores.

## Contas de demonstração

| Usuário | Matrícula | Perfil |
|---|---|---|
| dono | MG-001 | Proprietário |
| gerente | MG-002 | Gerente |
| caixa | MG-003 | Operadora de caixa |
| estoque | MG-004 | Estoquista |

Senha comum fictícia: `girassol123`. IDs de terminal: `CX-01`, `CX-02`.

- **Colaborador:** usuário ou matrícula + senha → Meu espaço.
- **Acesso rápido ao caixa:** ID do terminal + usuário ou matrícula + senha → Frente de caixa. O ID identifica a estação, não autentica a pessoa.
- O perfil de estoque não acessa o caixa. O operador não pode selecionar outro funcionário para atribuir uma venda.
- Recarregar a página exige novo login. O carrinho fica em memória e é descartado no logout (com aviso) ou recarregamento.
- No fluxo convencional, selecione um terminal antes de finalizar a venda.
- Gerente e proprietário possuem as mesmas permissões nesta alpha: a distinção administrativa será completada com o backend.

## Arquivos e pontos de edição

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Portal, formulários, shell da área interna e diálogos |
| `style.css` | Paleta, tipografia, layouts responsivos e componentes existentes |
| `demo-config.js` | Contas, papéis, ações permitidas, terminais e dados fictícios |
| `portal.js` | Login simulado, sessão, workspace, perfil, escala, ponto e menu dinâmico |
| `script.js` | Funções operacionais adaptadas da v0.1.0, regras e persistência local |
| `assets/sunflower.svg` | Ilustração botânica local, substituível por arquivo autorizado da marca |
| `demo_products.json` | Catálogo fictício adicional para testar a importação |
| `docs/` | Mapa funcional, arquitetura futura e critérios de teste |
| `tests/test_demo.py` | Testes automatizados de interface em Chromium |

As cores ficam em `:root` no CSS. A fonte serifada é Georgia e a fonte operacional é Segoe UI/Arial, evitando downloads externos. Não há dependências CDN. Para incluir novos módulos, altere os mapas `roles`, `actions`, `moduleInfo`, `labels`, `views` e os grupos de `buildNavigation()` de forma consistente.

### Persistência e reinicialização

O `localStorage` usa a chave exclusiva `girassol-demo-v020-alpha1`. Para limpar **somente** a demo, saia do sistema, abra o console do navegador (F12) e execute:

```js
localStorage.removeItem('girassol-demo-v020-alpha1');
location.reload();
```

A importação JSON é aditiva: códigos existentes são ignorados, e vendas/movimentações são preservadas. Não importe dados reais sem autorização. Este ambiente não sincroniza computadores nem abas concorrentes; use uma aba por vez. Uma atualização simultânea pode sobrescrever dados.

### Testes automatizados opcionais

```powershell
py -m pip install playwright
py -m playwright install chromium
py tests/test_demo.py
```

O teste usa um servidor HTTP temporário em loopback; não precisa do servidor da porta 8000. Há um modo `--inline` para ambientes que bloqueiam navegação HTTP, com armazenamento simulado. Consulte `docs/TESTES.md` para os resultados e limitações.

## Segurança e limites

As credenciais e regras estão no JavaScript, visíveis a qualquer pessoa com acesso ao navegador. Os controles de acesso são apenas demonstrativos, não uma barreira de segurança. Ponto/escala são exemplos; avatares são iniciais, sem fotos reais. Vendas não emitem documentos fiscais, não processam pagamentos e ainda trabalham com quantidades inteiras. O banco PostgreSQL, autenticação real, auditoria confiável, transações, backups, operação simultânea, fechamento de caixa e integração fiscal continuam pendentes. Não coloque dados pessoais ou comerciais reais nesta versão.

Próxima etapa: validar a experiência com usuários e construir o backend Django/PostgreSQL. Veja `docs/POSTGRESQL.md`.
