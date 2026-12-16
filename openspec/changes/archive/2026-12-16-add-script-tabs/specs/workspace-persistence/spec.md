## MODIFIED Requirements

### Requirement: Manter o trabalho no navegador
O sistema SHALL manter o banco, o modelo (quando houver), todas as abas de script (com seus nomes e textos) e a aba ativa entre visitas no mesmo navegador, migrando automaticamente trabalhos salvos com editor único.

#### Scenario: Fechar e voltar com vários scripts
- **WHEN** o aluno cria e renomeia duas abas de script, fecha a página e volta depois
- **THEN** as duas abas, seus nomes, seus textos e a aba que estava ativa continuam lá

#### Scenario: Trabalho salvo antes das abas de script
- **WHEN** o aluno abre o simulador tendo um texto salvo no formato antigo de editor único
- **THEN** esse texto aparece intacto na aba `script-1.sql`

#### Scenario: Banco salvo não abre
- **WHEN** o banco salvo não pode ser aberto
- **THEN** o sistema mantém o modelo (quando houver) e todas as abas de script e oferece recriar o banco em seu estado inicial

### Requirement: Restaurar os dados iniciais
O sistema SHALL permitir voltar ao estado inicial do banco, após confirmação, sem apagar nenhuma aba de script nem seus textos. Em trabalhos com modelo importado, a ação SHALL chamar-se "Restaurar dados" e recriar as tabelas e os dados iniciais; em bancos criados do zero, a ação SHALL chamar-se "Limpar banco" e apagar todas as tabelas, views e dados criados.

#### Scenario: Recuperar de um erro mantendo todas as abas
- **WHEN** o aluno tem múltiplos scripts abertos, apaga uma tabela por engano e confirma "Restaurar dados"
- **THEN** o banco volta ao estado inicial e todas as abas de script permanecem com seus textos

### Requirement: Baixar o SQL escrito
O sistema SHALL permitir baixar, pelo menu principal, tanto o script da aba ativa (usando o nome `.sql` dessa aba) quanto um arquivo `.sql` único reunindo todos os scripts abertos na ordem das abas.

#### Scenario: Baixar o script da aba ativa
- **WHEN** a aba ativa se chama `02-consultas.sql` e o aluno escolhe "Meu SQL (02-consultas.sql)" no menu
- **THEN** o navegador baixa `02-consultas.sql` em UTF-8 com o texto da aba ativa

#### Scenario: Baixar todos os scripts juntos
- **WHEN** há dois ou mais scripts abertos com conteúdo e o aluno escolhe "Todos os scripts (.sql)" no menu
- **THEN** o navegador baixa um arquivo `.sql` em UTF-8 contendo os scripts na ordem das abas, identificados pelo nome de cada aba

#### Scenario: Todos os scripts indisponível com apenas uma aba
- **WHEN** há apenas uma aba de script aberta e o aluno abre o menu principal
- **THEN** "Todos os scripts (.sql)" aparece desativada explicando que há apenas um script aberto
