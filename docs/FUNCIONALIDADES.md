# Mapeamento funcional — v0.2.0-alpha.2

| ID | Funcionalidade | Estado na demo | Critério de aceitação |
|---|---|---|---|
| RF01 | Portal e login | Simulado | Credenciais corretas abrem o workspace; incorretas exibem erro |
| RF02 | Acesso rápido ao caixa | Simulado | ID válido abre sessão restrita ao terminal; ID inválido exibe erro |
| RF03 | Workspace responsivo | Implementado | Exibe blocos conforme papel; sem acesso direto aos módulos ocultos pela navegação normal |
| RF04 | Perfil pessoal | Simulado | Nome, cargo, matrícula e turno; avatar por iniciais |
| RF05 | Escala | Ilustrativo | Mostra horários de exemplo conforme turno |
| RF06 | Ponto | Ilustrativo | Exibe histórico fictício identificado; não registra ponto |
| RF07 | Produtos | Herdado/adaptado | Consulta, filtro e edição por papel |
| RF08 | Estoque | Herdado/adaptado | Entrada, saída e ajuste; log com operador |
| RF09 | Vendas | Herdado/adaptado | Venda simulada, baixa de saldo, terminal e itens; operador apenas em login pessoal |
| RF10 | Funcionários | Herdado/adaptado | Cadastro e edição; criação de conta permanece separada |
| RF11 | Fornecedores | Herdado | Consulta agrupada pelo catálogo |
| RF12 | Financeiro | Herdado | Receita, custo, resultado bruto e ticket médio das vendas de teste |
| RF13 | Importação | Adaptado | Adiciona códigos novos sem apagar histórico |
| RF14 | Exportação | Herdado/adaptado | CSV para proprietário/gerente |
| RF15 | Sessão | Simulado | Logout encerra sessão e limpa o carrinho após confirmação |

| RF16 | Histórico e menu recolhível | Implementado | Voltar, avançar, navegar diretamente e preservar filtros |
| RF17 | Proteção de rascunhos | Implementado | Confirmação para sair com venda ou edição pendente |
| RF18 | Feedback de persistência | Implementado | Girassol sorridente somente após alteração gravada; erro sem sucesso |

## Matriz demonstrativa

| Módulo | Dono | Gerente | Caixa | Estoque |
|---|---|---|---|---|
| Meu espaço, perfil, escala e ponto | Sim | Sim | Sim | Sim |
| Visão geral | Sim | Sim | Não | Não |
| Produtos | Editar | Editar | Não (consulta no PDV) | Consultar |
| Estoque | Movimentar | Movimentar | Não | Movimentar |
| Vendas | Sim | Sim | Próprias | Não |
| Funcionários, fornecedores, financeiro | Sim | Sim | Não | Não |
| Importar e exportar catálogo | Sim | Sim | Não | Não |

O modo terminal por ID possui acesso apenas a vendas e ao histórico daquele terminal; não exibe dados de perfil pessoal nem identifica o operador.

Decisão: proprietário e gerente compartilham permissões nesta alpha; não existem ainda cadastro de usuários e auditoria administrativa. A matriz é um ponto de partida, não a política final de segurança.
