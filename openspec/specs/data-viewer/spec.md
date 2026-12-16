# data-viewer Specification

## Purpose
Permitir que o aluno veja as tabelas, os dados, o diagrama e o efeito de cada comando sem precisar escrever SQL.
## Requirements
### Requirement: Listar a estrutura do banco
O sistema SHALL listar as tabelas e views com suas colunas e tipos, indicando PK, FK e campos obrigatórios, e SHALL atualizar a lista após cada execução.

#### Scenario: Nova tabela
- **WHEN** o aluno executa um `CREATE TABLE` válido
- **THEN** a tabela aparece na lista sem recarregar a página

### Requirement: Ver os dados sem escrever SQL
O sistema SHALL mostrar os dados de uma tabela ou view em uma grade somente leitura, junto com o `SELECT` equivalente.

#### Scenario: Abrir uma tabela
- **WHEN** o aluno clica em `Pessoa`
- **THEN** o sistema mostra até 500 linhas e o `SELECT` usado para obtê-las

#### Scenario: Tabela vazia
- **WHEN** o aluno abre uma tabela sem linhas
- **THEN** o sistema mostra as colunas e informa que a tabela está vazia

### Requirement: Destacar o efeito dos comandos
Após uma execução que altere dados, o sistema SHALL indicar as linhas inseridas, alteradas e excluídas de cada tabela com PK e até 1.000 linhas.

#### Scenario: Alterar uma linha
- **WHEN** o aluno altera o nome de uma pessoa
- **THEN** a grade destaca a linha e mostra o valor anterior e o novo

#### Scenario: Excluir uma linha
- **WHEN** o aluno exclui um telefone
- **THEN** o sistema mostra a linha removida identificada como excluída

#### Scenario: Tabela grande
- **WHEN** a tabela alterada tem mais de 1.000 linhas
- **THEN** o sistema mostra só a quantidade de linhas afetadas

#### Scenario: Destaque sem depender de cor
- **WHEN** há linhas destacadas
- **THEN** cada uma também traz um texto ou símbolo que indica a operação

### Requirement: Ver o diagrama
Quando o trabalho vier de um exemplo ou modelo `.nkm`, o sistema SHALL mostrar o diagrama lógico do modelo importado, SHALL informar que ele não acompanha mudanças feitas por SQL e SHALL oferecer um link que abre o mesmo modelo no Neko Model, em outra aba. Quando o banco tiver sido criado do zero, o sistema SHALL manter a aba Diagrama disponível, informando enquanto não houver tabelas e desenhando o diagrama lógico atualizado das tabelas, chaves e views atuais do banco após cada execução, com link para abri-lo no Neko Model.

#### Scenario: Abrir o diagrama
- **WHEN** o aluno abre o diagrama do exemplo Marketplace
- **THEN** o sistema mostra as tabelas e os relacionamentos do modelo

#### Scenario: Continuar no Neko Model
- **WHEN** o aluno escolhe abrir o modelo no Neko Model
- **THEN** o Neko Model abre em outra aba com o mesmo modelo
- **AND** o trabalho no simulador continua aberto

#### Scenario: Diagrama de banco do zero ainda sem tabelas
- **WHEN** o aluno cria um banco do zero e abre a aba Diagrama antes de criar qualquer tabela
- **THEN** o sistema informa que o banco ainda não tem tabelas e orienta a usar `CREATE TABLE`

#### Scenario: Diagrama atualizado ao criar tabelas via SQL
- **WHEN** o aluno cria tabelas relacionadas com `CREATE TABLE` em um banco do zero e abre a aba Diagrama
- **THEN** o sistema desenha o diagrama lógico com as tabelas, chaves e ligações atuais do banco e oferece o link para abri-lo no Neko Model

### Requirement: Exibir conteúdo com segurança
O sistema MUST exibir dados, nomes e mensagens como texto, sem interpretar HTML nem executar scripts.

#### Scenario: HTML em um campo
- **WHEN** uma linha contém `<img src=x onerror=alert(1)>`
- **THEN** a grade mostra exatamente esse texto e nenhum script é executado

#### Scenario: Script em um modelo importado
- **WHEN** um modelo traz HTML ou script em títulos, nomes ou notas
- **THEN** nenhum script é executado ao exibir o diagrama

