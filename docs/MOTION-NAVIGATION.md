# Navigation & Motion Update | alpha.2

## Organização

- `navigation.js`: go() delega para navigate(); startNavigation() cria uma sessão de histórico. pushState cria rotas, popstate recupera estado. replaceState normaliza a entrada inicial e rotas não autorizadas. O histórico do navegador não é uma autenticação. As rotas continuam com hash para GitHub Pages.
- `routeCache`: mapa em memória por módulo, com query, filter, offset, scroll, pagamento e terminal. É limpo ao sair. Carrinho também fica em memória. Não persistimos rascunhos em disco.
- `allowLeave`, `dirtyForm` e `allowDiscardForm`: confirmam saída do PDV com carrinho ou descarte de formulário alterado. A confirmação de saída do módulo mantém o carrinho; logout descarta. beforeunload depende das regras do navegador. Não captura todas as situações de encerramento forçado.
- `portal.js`: authenticateDemo() resolve imediatamente; o indicador de login fica disponível enquanto a promessa estiver pendente, sem atraso artificial. A entrada e saída têm fade. Uma autenticação futura deve substituir a simulação por uma chamada ao servidor.

## Movimento

`animations.css` define as durações globais. `style.css` contém as regras de menu e responsividade. O CSS de movimento é carregado após o CSS principal. Não há CDN.

| Interação | Duração |
|---|---|
| Botões e foco | 150 ms |
| Troca de módulo | 200 ms |
| Menu | 220 ms |
| Modal | 220 ms |
| Portal | 350 ms |
| Notificação | 250 ms |
| Giro de commit | 70 ms dentro de cada ciclo de 650 ms |

O giro completa 360 graus nos primeiros 10,76923077% do ciclo (70/650) e fica parado por 580 ms. A notificação permanece visível por 3,5 s; nova notificação substitui a anterior. O mascote sorridente fica estático; o girassol pequeno gira. Ambos são SVG locais. Para mudar o tempo do giro, altere `commit-pulse` e `animation-duration` conjuntamente. O PDV evita animações em pesquisa, botões e carrinho. `prefers-reduced-motion` desliga animações.

## Persistência e semântica de commit

Neste front-end, commit significa a gravação efetiva de um estado diferente no localStorage, não um commit do Git nem uma transação SQL. `save()` compara o estado serializado com o último estado confirmado e só dispara `notify(text, 'commit')` após `setItem()` bem-sucedido. Salvar sem alterações, importar só duplicatas, pesquisar ou navegar não dispara o mascote. Ajuste de estoque sem mudar saldo não cria movimentação. Falha de gravação restaura o último estado, mantém o carrinho em caso de venda e exibe erro. Reabra um formulário após falha para evitar referências obsoletas.

Operações cobertas: criar/editar produto, movimentar estoque, criar/editar funcionário, finalizar venda, importar produtos novos. Venda gera uma confirmação, mesmo com vários itens e movimentações. Ainda não é uma operação atômica multiusuário. Use uma aba por vez. Ao migrar para Django/PostgreSQL, emitir feedback de sucesso somente após resposta confirmando a transação no servidor.

## Acesso por terminal

`#caixa` aceita CX-01 ou CX-02 sem senha, exclusivamente em demonstração. `terminal` é um papel separado, com sales e ações add/remove/finish. Não tem perfil pessoal, não falsifica operador; registra `employeeId: null`, `employee: Terminal CX-01` e terminal. O histórico do modo terminal filtra pelo ID e não mostra nomes dos operadores. Login pessoal mantém permissões e identificação anteriores. Na versão real, o ID é identificador público, não senha; usar terminal cadastrado e sessão autenticada do operador, por exemplo PIN individual com proteção contra tentativas, troca de turno e autorização no servidor. Não publicar dados reais.
