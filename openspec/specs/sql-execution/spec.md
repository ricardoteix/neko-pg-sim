# sql-execution Specification

## Purpose
Executar o SQL do aluno em um PostgreSQL real, com proteção contra enganos e consultas sem fim.

## Requirements
### Requirement: Escrever e executar SQL
O sistema SHALL oferecer um editor com destaque de sintaxe e sugestão de tabelas e colunas, executando o SQL por botão ou `Ctrl+Enter`.

#### Scenario: Executar tudo
- **WHEN** não há texto selecionado e o aluno executa
- **THEN** o sistema executa todo o conteúdo do editor

#### Scenario: Executar a seleção
- **WHEN** há texto selecionado e o aluno executa
- **THEN** o sistema executa apenas a seleção

#### Scenario: Editor vazio
- **WHEN** o texto a executar está vazio ou só tem comentários
- **THEN** o sistema informa que não há comando para executar

### Requirement: Mostrar o resultado de cada comando
O sistema SHALL mostrar, na ordem, uma grade para comandos que devolvem linhas e a quantidade de linhas afetadas para comandos de escrita.

#### Scenario: Vários comandos
- **WHEN** o aluno executa um `UPDATE` seguido de um `SELECT`
- **THEN** o sistema mostra a quantidade de linhas alteradas e, depois, a grade do `SELECT`

#### Scenario: Colunas com o mesmo nome
- **WHEN** um `SELECT` devolve duas colunas chamadas `nome`
- **THEN** a grade mostra as duas, com seus próprios valores

#### Scenario: Nulo e texto vazio
- **WHEN** o resultado tem um `NULL` e um texto vazio
- **THEN** os dois aparecem de forma diferente na grade

#### Scenario: Resultado grande
- **WHEN** o resultado tem mais de 500 linhas
- **THEN** a grade mostra as 500 primeiras e informa o total

### Requirement: Execução tudo ou nada
Quando um comando falhar, o sistema SHALL desfazer todos os comandos daquela execução, salvo os já confirmados com `COMMIT`, e SHALL dizer isso ao aluno.

#### Scenario: Erro no segundo comando
- **WHEN** o aluno executa dois `INSERT` e o segundo falha
- **THEN** nenhum dos dois fica gravado e o sistema informa que nada foi alterado

### Requirement: Indicar transação aberta
O sistema SHALL mostrar quando há uma transação aberta ou com erro e SHALL oferecer as ações para encerrá-la.

#### Scenario: BEGIN sem COMMIT
- **WHEN** o aluno executa `BEGIN` sem encerrar a transação
- **THEN** a tela indica a transação aberta e oferece `COMMIT` e `ROLLBACK` até ela terminar

#### Scenario: Transação com erro
- **WHEN** um comando falha dentro de uma transação aberta
- **THEN** o sistema indica que só é possível desfazer e oferece `ROLLBACK`

### Requirement: Avisar antes de alterar a tabela inteira
O sistema MUST pedir confirmação antes de executar `UPDATE` ou `DELETE` sem `WHERE`.

#### Scenario: DELETE sem WHERE
- **WHEN** o aluno executa `DELETE FROM Cliente`
- **THEN** o sistema avisa que todas as linhas de `Cliente` podem ser apagadas e só executa após a confirmação

#### Scenario: WHERE apenas em comentário
- **WHEN** a palavra `WHERE` aparece só em um comentário ou texto entre aspas simples
- **THEN** o sistema mostra o aviso

#### Scenario: Comando com WHERE
- **WHEN** o aluno executa `DELETE FROM Cliente WHERE id_cliente = 1`
- **THEN** o sistema executa sem pedir confirmação

### Requirement: Interromper consultas demoradas
O sistema SHALL interromper uma execução após 10 segundos ou quando o aluno pedir, sem travar a página.

#### Scenario: Consulta sem fim
- **WHEN** uma consulta recursiva passa de 10 segundos
- **THEN** o sistema a interrompe, reabre o banco com os dados confirmados antes dela e explica o que aconteceu

#### Scenario: Interrupção pelo aluno
- **WHEN** o aluno clica em "Interromper" durante uma execução
- **THEN** a execução para e o editor mantém o texto

