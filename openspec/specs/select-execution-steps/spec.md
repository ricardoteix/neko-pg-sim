# select-execution-steps Specification

## Purpose
Explicar um SELECT etapa por etapa, na ordem em que o PostgreSQL o executa.
## Requirements
### Requirement: Explicar a ordem lógica de um SELECT passo a passo
O sistema SHALL oferecer, na barra do editor ao lado de "Executar", a ação "Passo a passo", que analisa a consulta `SELECT` do editor (ou do trecho selecionado) e mostra na aba Resultado a relação entre a ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`) e a ordem lógica de avaliação no SGBD (`1º FROM`, `2º WHERE`, `3º GROUP BY`, `4º HAVING`, `5º SELECT`, `6º ORDER BY`, `7º LIMIT`).

#### Scenario: Consulta com todas as cláusulas ou parte delas
- **WHEN** o aluno escreve um `SELECT` simples (por exemplo, apenas com `SELECT`, `FROM` e `WHERE`) e aciona "Passo a passo"
- **THEN** o sistema exibe todas as 7 posições na ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`) e todas as 7 etapas na ordem lógica (`1º` a `7º`), destacando as cláusulas usadas e indicando as não usadas sem renumerar as etapas

#### Scenario: Explicar apenas o trecho selecionado
- **WHEN** o editor contém vários comandos, o aluno seleciona um único `SELECT` e aciona "Passo a passo"
- **THEN** o sistema explica apenas o `SELECT` selecionado, sem executar os demais comandos do editor

#### Scenario: Nota sobre otimizador físico
- **WHEN** o passo a passo de um `SELECT` é exibido
- **THEN** a tela informa que aquela é a ordem lógica da linguagem SQL e que o otimizador do banco pode usar atalhos equivalentes internamente

### Requirement: Mostrar contagens e prévia real dos dados em cada etapa
Em cada etapa usada pelo `SELECT`, o sistema SHALL informar quantas linhas ou grupos resultam daquela etapa no banco atual e SHALL permitir expandir a etapa para ver uma prévia de até 5 linhas dos dados intermediários.

#### Scenario: Funil de filtros e agrupamento
- **WHEN** o aluno aciona "Passo a passo" em um `SELECT` com `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY` e `LIMIT`
- **THEN** cada etapa mostra sua contagem real (linhas combinadas no `FROM`, linhas mantidas no `WHERE`, grupos formados no `GROUP BY`, grupos mantidos no `HAVING`, colunas/apelidos projetados no `SELECT`, ordenação no `ORDER BY` e corte final no `LIMIT`)
- **AND** ao expandir uma etapa usada, o sistema exibe até 5 linhas correspondentes àquele ponto da avaliação (incluindo os grupos e a contagem por grupo em `GROUP BY` e `HAVING`)

#### Scenario: JOIN entre tabelas com colunas de mesmo nome
- **WHEN** o `SELECT` faz `JOIN` entre tabelas que possuem colunas com o mesmo nome (como `nome`)
- **THEN** as etapas `1º FROM` e `2º WHERE` calculam a contagem e exibem a prévia intermediária sem falhar por coluna duplicada

#### Scenario: Consulta que resulta em zero linhas
- **WHEN** o `SELECT` devolve zero linhas por causa de um filtro em `WHERE` ou `HAVING` e o aluno aciona "Passo a passo"
- **THEN** o funil mostra quantas linhas existiam antes do filtro e em qual etapa o total chegou a zero

### Requirement: Proteger o banco durante o passo a passo
A ação "Passo a passo" MUST NOT alterar tabelas, sequências ou dados do banco e MUST preservar transações abertas pelo aluno.

#### Scenario: Comando que não é um SELECT direto
- **WHEN** o aluno aciona "Passo a passo" com o editor vazio, com vários comandos sem seleção, com `INSERT`/`UPDATE`/`DELETE`/`CREATE` ou com `WITH`/`UNION`
- **THEN** o sistema não altera nada no banco e explica que o passo a passo requer selecionar um único comando `SELECT` direto

#### Scenario: SELECT com erro durante transação aberta
- **WHEN** o aluno abriu uma transação com `BEGIN`, escreveu um `SELECT` com coluna inexistente e acionou "Passo a passo"
- **THEN** o sistema mostra a explicação didática do erro, destaca o trecho no editor e mantém a transação aberta sem colocá-la em estado de erro

