# Testes e validação da alpha.2

## Resultado nesta entrega

- `node --check` nos quatro arquivos JavaScript: aprovado.
- `python tests/test_demo.py --inline`: aprovado em Chromium/Playwright. O teste utiliza os arquivos HTML/CSS/JS reais com localStorage simulado. Verifica login, rejeição de senha/ID inválido, papel terminal restrito, venda sem operador pessoal, baixa de estoque, persistência simulada, permissões, retorno/avanço, preservação de pesquisa, menu recolhível, proteção de carrinho inclusive no histórico do navegador, preservação de pagamento/terminal, formulário alterado, feedback de commit, ajuste sem mudança, falha de gravação com rollback, importação aditiva e layout mobile 390 px.
- `python tests/test_demo.py` tentou acessar servidor HTTP temporário, mas Chromium retornou ERR_BLOCKED_BY_ADMINISTRATOR. Carregamento real de recursos por HTTP, persistência real entre recargas e desempenho na rede do mercado precisam ser validados localmente. O modo inline não verifica carregamento dos SVG por URL HTTP.

## Checklist manual

- [ ] Executar no VS Code/Live Server e conferir as imagens e o portal.
- [ ] Entrar como caixa pelo ID CX-01; conferir que usuário e senha ficam ocultos e que somente o PDV é acessível.
- [ ] Testar CX-99 e tentar abrir #finance no modo terminal: acesso não permitido.
- [ ] Entrar como dono; abrir Produtos, pesquisar arroz, abrir Estoque, voltar e avançar pelo navegador.
- [ ] Recolher/expandir o menu em desktop e celular.
- [ ] Movimentar estoque e conferir o mascote sorridente e o giro curto no canto inferior direito.
- [ ] Ajustar estoque para o mesmo saldo: sem mascote de sucesso.
- [ ] Alterar formulário e cancelar: verificar confirmação.
- [ ] Adicionar item no caixa; negar saída, depois aceitar e retornar. Carrinho e pagamento devem permanecer.
- [ ] Finalizar venda e conferir apenas uma confirmação de gravação.
- [ ] Recarregar na mesma origem; entrar novamente e verificar dados.
- [ ] Ativar redução de movimento nas configurações do sistema e confirmar que o giro para.

Não implantar em produção: segurança, concorrência, rede real, pagamentos, hardware, emissão fiscal e ponto oficial não validados.
