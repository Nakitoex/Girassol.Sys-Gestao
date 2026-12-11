# Changelog

## 0.2.0-alpha.2 — 2026-12-11

### Added
- Menu persistente/recolhível, seta de retorno, início e histórico de rotas por sessão.
- Preservação de filtros, pesquisa, paginação, carrinho, terminal e pagamento.
- Motion system CSS, girassol de carregamento e mascote sorridente para gravações confirmadas.
- Confirmação de saída com rascunhos, suporte a redução de movimento e testes adicionais.

### Changed
- Acesso rápido da demo somente pelo ID; papel `terminal` restrito a vendas. Não identifica funcionário.
- Feedback de gravação com comparação de estado e reversão em caso de falha.
- Chave local da alpha.1 mantida para preservar os dados.

### Limitations
- Sem autenticação real, concorrência, PostgreSQL ou auditoria confiável.
- Testes em Chromium inline passaram; acesso HTTP local bloqueado no ambiente.


## 0.2.0-alpha.1 — 2026-12-11

### Added
- Portal de colaboradores com identidade visual experimental e acesso rápido ao caixa.
- Quatro contas fictícias, dois terminais e navegação baseada em perfis demonstrativos.
- Workspace responsivo, perfil, escala e histórico de ponto ilustrativos.
- Itens históricos de venda, identificação de operador e terminal, log de movimentação.
- Documentação, catálogo fictício de importação e testes automatizados.

### Changed
- Paleta mostarda, azul, marrom, branco/marfim e detalhes escuros.
- Armazenamento separado da v0.1.0, sem dados reais embutidos.
- Importação passa a ser aditiva; não exclui vendas nem movimentações.
- Venda usa operador autenticado na demo, sem seleção arbitrária de funcionário.

### Known limitations
- Autenticação/permissões e persistência apenas no navegador. Sem backend ou PostgreSQL.
- Sem sincronização de caixas simultâneos; escala e ponto fictícios; avatar por iniciais.
- Sem emissão fiscal, pagamento real ou venda fracionada.
