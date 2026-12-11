# Próxima etapa: PostgreSQL + Django

O banco **não foi instalado nem integrado** nesta entrega. A DEMO é JavaScript estático. O ID do caixa é um cadastro de terminal; a conta é uma identidade individual.

## Preparação inicial (Windows)

1. Acesse https://www.postgresql.org/download/windows/ e escolha o instalador oficial apropriado. Instale o servidor PostgreSQL e, opcionalmente, pgAdmin. Guarde a senha administrativa fora do Git.
2. Use o pgAdmin ou `psql` para conectar a `localhost`, porta padrão 5432. Crie um usuário de desenvolvimento separado do superusuário.
3. No Query Tool conectado como administrador, execute separadamente (substitua a senha de exemplo):

```sql
CREATE ROLE girassol_dev LOGIN PASSWORD 'SUBSTITUA_POR_UMA_SENHA_LOCAL_FORTE';
CREATE DATABASE girassol_dev OWNER girassol_dev;
```

Não versionar a senha nem expor a porta 5432 à rede. O navegador acessará apenas o backend HTTP/HTTPS. Não execute `CREATE DATABASE` dentro de uma transação.

4. Conecte-se ao banco `girassol_dev` com o usuário criado e execute `SELECT current_database(), current_user;` para validar.
5. Em uma branch própria, prepare o ambiente Python e Django, configure as variáveis de ambiente, crie os modelos e as migrações. Django será responsável pelo esquema da aplicação; não crie tabelas duplicadas manualmente para o ERP.

## Entidades iniciais (proposta, ainda não implementada)

- Usuário Django (identidade), grupos/permissões, funcionário (perfil vinculado).
- Terminal (ID único, ativo), sessão de caixa (operador, terminal, abertura, fechamento).
- Produto (código único, unidade, custo e preço em NUMERIC), códigos de barras, movimentos de estoque (produto, quantidade, operador, motivo, data).
- Venda, itens de venda (preço e custo históricos), pagamentos, estornos.
- Escala e registros de jornada; integrar solução oficial conforme requisitos do mercado.

## Fluxo futuro

Navegador → Django (autenticação, autorização, regras) → PostgreSQL (persistência).

A confirmação de venda deve registrar venda, itens, pagamentos e movimentos em uma transação atômica. Deve validar o saldo e tratar concorrência entre caixas. A autorização precisa ser verificada no servidor, incluindo o acesso ao próprio perfil e ao próprio histórico.

O servidor e o banco podem rodar em uma máquina da rede interna. Avaliar hardware, backups, restauração, HTTPS local, nobreak, firewall, disponibilidade e contingência antes de implantar. Integração fiscal e ponto oficial exigem validação especializada; não confundir esta demo com solução fiscal ou trabalhista pronta.
