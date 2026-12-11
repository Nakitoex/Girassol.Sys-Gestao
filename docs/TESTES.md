# Testes e validação da alpha.1

## Resultado no ambiente de desenvolvimento

- Sintaxe JavaScript: `node --check` nos três arquivos JS.
- Chromium + Playwright: suíte `python tests/test_demo.py --inline` executada com sucesso. Foram carregados o HTML/CSS/JS da entrega e usados controles reais do navegador. O ambiente bloqueou navegação por HTTP e file://; o modo inline simula localStorage em memória e reconstitui os dados em nova página. Portanto a persistência real por origem e o carregamento de arquivos por servidor HTTP não foram validados neste ambiente.
- Cobertura: login válido/inválido, ID de caixa inválido, bloqueio de perfil estoque no PDV, rota financeira restrita, ponto ilustrativo, venda por código, baixa de estoque, vínculo do operador e terminal, restauração simulada, movimentação, navegação do dono, importação aditiva, ausência de erro JavaScript e largura mobile 390 px em portal/workspace.

## Checklist manual no seu computador

- [ ] Abrir o portal no servidor HTTP e testar a tela em 1366×768 e celular.
- [ ] Entrar em cada conta, conferir menus e sair.
- [ ] Testar ID CX-99, senha errada e estoquista tentando entrar no caixa.
- [ ] Acessar `#caixa` sem login e confirmar que exige credenciais.
- [ ] Entrar em CX-01 como caixa e buscar código 1001 + Enter.
- [ ] Finalizar venda de R$ 24,90, conferir estoque 32 → 31 (em estado inicial).
- [ ] Recarregar a página, entrar novamente e conferir persistência.
- [ ] Abrir meu perfil, ponto e escala; verificar que são exemplos.
- [ ] Entrar como estoque e registrar uma entrada de 2 unidades.
- [ ] Entrar como dono e importar `demo_products.json`; histórico deve permanecer.
- [ ] Testar exportação CSV e cadastro de produto/funcionário.
- [ ] Medir tempo de resposta no computador do mercado, sem dados reais.

Não há validação de concorrência, segurança real, hardware de caixa, rede da loja, pagamentos, emissão fiscal ou ponto oficial. Não implantar a alpha em produção.
