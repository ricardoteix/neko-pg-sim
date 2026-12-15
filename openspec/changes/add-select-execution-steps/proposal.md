## Why

Quem está aprendendo SQL escreve `SELECT` na primeira linha e naturalmente imagina que o banco o executa de cima para baixo, o que torna confusas regras fundamentais como não poder usar apelidos do `SELECT` no `WHERE` ou precisar de `HAVING` para filtrar agregações. Como o simulador roda um PostgreSQL real no navegador, podemos mostrar ao aluno tanto a correspondência entre a ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`) e a ordem lógica (`1º` a `7º`) quanto os dados intermediários reais em cada etapa da consulta.

## What Changes

- Novo botão **Passo a passo** na barra do editor, ao lado de **Executar** (respeitando trecho selecionado quando houver).
- Para consultas `SELECT` diretas, a aba **Resultado** passa a mostrar:
  - **Ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`):** as 7 posições na ordem da escrita (`[5º] SELECT`, `[1º] FROM`, `[2º] WHERE`, `[3º] GROUP BY`, `[4º] HAVING`, `[6º] ORDER BY`, `[7º] LIMIT`), exibindo o trecho escrito pelo aluno ou indicando quando a cláusula não foi usada.
  - **Ordem lógica de avaliação (`1º` a `7º`):** todas as 7 etapas fixas em sequência, com explicação em português, contagem real de linhas ou grupos no banco e prévia expansível (até 5 linhas) dos dados intermediários nas etapas usadas (incluindo os grupos formados e suas contagens em `GROUP BY` / `HAVING`).
  - Nota didática esclarecendo a diferença entre a ordem lógica da linguagem SQL e os atalhos físicos do otimizador do PostgreSQL.
- Tratamento amigável quando o comando não for um único `SELECT` direto (editor vazio, vários comandos sem seleção, `INSERT`/`CREATE`, `WITH` ou `UNION`) ou quando o `SELECT` tiver erro de SQL (exibindo a explicação didática e marcando o erro no editor).
- Execução das consultas intermediárias protegida por `SAVEPOINT` + `ROLLBACK` para nunca gravar efeitos colaterais nem corromper uma transação aberta do aluno.
- Aprimoramento nos erros didáticos: quando o aluno usar um apelido (`AS`) do `SELECT` dentro de `WHERE` ou `HAVING`, explicar que essas etapas rodam antes do `5º SELECT` (onde o apelido nasce), ao contrário do `6º ORDER BY`.

## Capabilities

### New Capabilities
- `select-execution-steps`: decompor uma consulta `SELECT` nas 7 etapas da ordem lógica (`5 · 1 · 2 · 3 · 4 · 6 · 7`), mostrando a ordem escrita, o funil real de linhas/grupos e uma prévia expansível dos dados em cada etapa usada.

### Modified Capabilities
- `didactic-errors`: explicar erros causados pelo uso antecipado de apelidos do `SELECT` em cláusulas avaliadas antes da etapa 5 (`WHERE`, `GROUP BY`, `HAVING`) e contextualizar o erro de agregação no `WHERE` pela ordem lógica das etapas.

## Impact

- **Código:** análise das cláusulas de nível zero de um `SELECT` e detecção de apelidos em `src/sql/`; geração e execução segura das sondas intermediárias (`SAVEPOINT` + `ROLLBACK`) em `src/sql/` + `src/engine/`; componente visual das 7 etapas em `src/ui/`; botão **Passo a passo** em `src/app.ts`; tradutor `42703`/`42803` em `src/errors/translate.ts`; estilos em `src/style.css`.
- **Dados salvos:** nenhuma alteração em `Session` ou no IndexedDB.
- **Dependências:** nenhuma nova.
