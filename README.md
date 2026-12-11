# 📦 Sistema de Gestão de Mercadorias e Funcionários

![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-orange)
![HTML5](https://img.shields.io/badge/HTML5-21262D?style=for-the-badge&logo=html5&logoColor=D07764)
![CSS3](https://img.shields.io/badge/CSS3-21262D?style=for-the-badge&logo=css&logoColor=81A4CD)
![JavaScript](https://img.shields.io/badge/JavaScript-21262D?style=for-the-badge&logo=javascript&logoColor=D4C078)
![Python](https://img.shields.io/badge/Python-21262D?style=for-the-badge&logo=python&logoColor=81A4CD)
![GitHub](https://img.shields.io/badge/GitHub-21262D?style=for-the-badge&logo=github&logoColor=FFFFFF)
![Git](https://img.shields.io/badge/Git-21262D?style=for-the-badge&logo=git&logoColor=D07764)

## 📖 Sobre o projeto

O projeto tem como objetivo desenvolver um sistema de gestão de mercadorias e funcionários para pequenos estabelecimentos comerciais, facilitando o controle de estoque, a organização das informações e o acompanhamento da jornada de trabalho dos colaboradores.

Nesta primeira etapa, o desenvolvimento será concentrado no **front-end**, com a construção das interfaces e da estrutura visual do sistema. Posteriormente, serão implementados o back-end em Python e a integração com um banco de dados, permitindo o funcionamento completo das funcionalidades planejadas.

## 🎯 Objetivos

- Centralizar as informações de mercadorias e funcionários.
- Facilitar o controle de entradas e saídas de produtos.
- Auxiliar na organização e reposição do estoque.
- Facilitar o registro e acompanhamento da jornada de trabalho.
- Reduzir erros decorrentes de controles manuais.
- Proporcionar uma interface simples, intuitiva e responsiva.

## 🛠️ Funcionalidades planejadas

### Gestão de mercadorias

- Cadastro, consulta, edição e exclusão de produtos.
- Registro de entradas e saídas de mercadorias.
- Consulta de quantidades disponíveis em estoque.
- Alertas de estoque baixo e relatórios de movimentação.

### Gestão de funcionários

- Cadastro e consulta de funcionários.
- Registro de entrada e saída por meio de ponto eletrônico.
- Consulta do histórico de registros de ponto.
- Acompanhamento da jornada de trabalho.

### Administração

- Painel de gerenciamento (dashboard).
- Autenticação e controle de permissões de acesso.
- Emissão de relatórios administrativos.

> **Importante:** nesta fase, as funcionalidades são planejadas ou representadas por interfaces. O processamento de dados, a autenticação e o armazenamento persistente dependerão da implementação do back-end e do banco de dados.

## 💻 Tecnologias

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estruturação das páginas e formulários. |
| CSS3 | Estilização, layout e responsividade. |
| Python | Desenvolvimento do back-end e das regras de negócio em uma etapa posterior. |
| Banco de dados | Armazenamento persistente das informações; tecnologia a definir. |

## 🚧 Etapas de desenvolvimento

- [ X ] Desenvolver as interfaces do front-end em HTML e CSS.
- [ X ] Construir as telas de gestão de mercadorias e funcionários.
- [ ] Definir a arquitetura e desenvolver o back-end em Python.
- [ ] Modelar e implementar o banco de dados.
- [ ] Integrar o front-end ao back-end.
- [ ] Implementar autenticação e permissões.
- [ ] Realizar testes, validação e documentação final.

## 🚀 Como executar

Na etapa inicial, não será necessário instalar um servidor ou configurar um banco de dados para visualizar as páginas estáticas.

1. Clone ou baixe este repositório.
2. Abra a pasta do projeto.
3. Quando a página inicial estiver disponível, abra o arquivo HTML correspondente no navegador.

As instruções de instalação e execução do back-end serão adicionadas conforme a evolução do projeto.

## 📌 Status do projeto

**Em desenvolvimento — fase inicial de front-end.**

Este repositório será atualizado progressivamente à medida que novas funcionalidades forem desenvolvidas e integradas ao sistema.

## Versionamento do sistema ~~~
## v0.2.0 | Commercial Preview
- [ ] Corrigir inconsistências e erros do front-end
- [ ] Separar os arquivos JavaScript por módulo
- [ ] Criar catálogo fictício para demonstração
- [ ] Impedir exclusão acidental do histórico na importação
- [ ] Aprimorar dashboard e indicadores
- [ ] Atualizar README, screenshots e CHANGELOG
- [ ] Preparar demonstração comercial
- [ ] Apresentar o sistema ao proprietário

## v0.3.0 | Core Foundation
- [ ] Criar ambiente virtual Python
- [ ] Configurar Django e Django REST Framework
- [ ] Configurar PostgreSQL
- [ ] Modelar entidades e relacionamentos
- [ ] Criar migrações e restrições de integridade
- [ ] Implementar API REST
- [ ] Integrar o front-end à API
- [ ] Substituir localStorage como fonte principal de dados
- [ ] Criar rotina de importação e validação do catálogo

## v0.4.0 | Access Control
- [ ] Implementar tela de login
- [ ] Implementar autenticação e sessões seguras
- [ ] Criar perfis de administrador, gerente, caixa e estoquista
- [ ] Validar permissões no servidor
- [ ] Implementar recuperação de acesso
- [ ] Registrar operações administrativas em logs
- [ ] Proteger dados sensíveis

## v0.5.0 | Inventory Management
- [ ] Finalizar cadastro e edição de produtos
- [ ] Implementar inativação de produtos
- [ ] Suportar múltiplos códigos de barras
- [ ] Organizar categorias e unidades de medida
- [ ] Registrar entradas, saídas, perdas e ajustes
- [ ] Identificar o responsável pela movimentação
- [ ] Implementar controle de estoque mínimo
- [ ] Implementar lotes e validade para perecíveis
- [ ] Criar inventário físico e conciliação de saldos
- [ ] Testar movimentações simultâneas

## v0.6.0 | Employee Management
- [ ] Finalizar cadastro e inativação de funcionários
- [ ] Criar cargos e setores
- [ ] Implementar gestão de turnos e escalas
- [ ] Vincular funcionários aos usuários
- [ ] Criar histórico administrativo de jornadas
- [ ] Validar os requisitos legais antes de oferecer ponto eletrônico oficial

## v0.7.0 | Sales Management
- [ ] Implementar registro persistente de vendas
- [ ] Registrar itens, preços e custos históricos
- [ ] Suportar quantidades fracionadas e produtos por peso
- [ ] Implementar abertura e fechamento de caixa demonstrativo
- [ ] Registrar formas de pagamento
- [ ] Implementar descontos autorizados
- [ ] Criar cancelamento e estorno auditáveis
- [ ] Garantir baixa de estoque em transação atômica
- [ ] Testar leitores de códigos de barras
- [ ] Definir integração com o sistema fiscal existente

## v0.8.0 | Business Intelligence
- [ ] Criar cadastro completo de fornecedores
- [ ] Criar controle básico de compras
- [ ] Implementar relatórios por período
- [ ] Exibir receita, custos e resultado bruto
- [ ] Criar indicadores de produtos mais vendidos
- [ ] Criar relatórios de perdas e reposição
- [ ] Implementar exportação de relatórios

## v0.9.0 | Beta
- [ ] Implementar testes unitários
- [ ] Implementar testes de integração
- [ ] Testar fluxos completos de operação
- [ ] Testar permissões e segurança
- [ ] Implementar backup automático
- [ ] Testar restauração do banco de dados
- [ ] Configurar HTTPS e ambiente de homologação
- [ ] Executar projeto-piloto sem substituir o sistema atual
- [ ] Registrar e corrigir feedbacks

## v1.0.0-rc.1 | Release Candidate
- [ ] Congelar novas funcionalidades
- [ ] Corrigir bugs críticos
- [ ] Validar critérios de aceitação
- [ ] Obter aprovação do proprietário
- [ ] Preparar documentação e manual de usuário
- [ ] Definir suporte e procedimento de recuperação

## v1.0.0 | Stable Release
- [ ] Publicar release oficial
- [ ] Configurar ambiente de produção
- [ ] Migrar dados autorizados e validados
- [ ] Treinar os funcionários
- [ ] Ativar monitoramento e backups
- [ ] Documentar limitações da versão
- [ ] Definir rotina de manutenção
