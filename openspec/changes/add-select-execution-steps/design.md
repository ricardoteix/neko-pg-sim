## Context

O simulador executa comandos SQL em um PostgreSQL real (PGlite) dentro de um Web Worker (`src/engine/`), divide comandos com um tokenizador próprio (`src/sql/tokenizer.ts`), traduz erros do PostgreSQL para explicações didáticas (`src/errors/translate.ts`) e exibe resultados na aba **Resultado** (`src/ui/results.ts`).

Nas aulas de SQL, a ordem lógica de avaliação de um `SELECT` é ensinada pela sequência **5 · 1 · 2 · 3 · 4 · 6 · 7**, contrastando a posição escrita de cada cláusula com o momento em que o SGBD a avalia:

| Ordem escrita | Cláusula | Ordem lógica no SGBD |
|---|---|---|
| 1ª linha (`[5º]`) | `SELECT [DISTINCT]` | **5º passo** — projeta expressões, cria apelidos (`AS`) e aplica `DISTINCT` |
| 2ª linha (`[1º]`) | `FROM` (+ `JOIN ... ON`) | **1º passo** — lê e combina as tabelas de origem |
| 3ª linha (`[2º]`) | `WHERE` | **2º passo** — filtra linhas individuais antes do agrupamento |
| 4ª linha (`[3º]`) | `GROUP BY` | **3º passo** — agrupa as linhas sobreviventes |
| 5ª linha (`[4º]`) | `HAVING` | **4º passo** — filtra os grupos formados |
| 6ª linha (`[6º]`) | `ORDER BY` | **6º passo** — ordena o resultado (já enxerga apelidos do `SELECT`) |
| 7ª linha (`[7º]`) | `LIMIT` / `OFFSET` | **7º passo** — recorta a fatia final de linhas entregues |

## Goals / Non-Goals

**Goals:**
- Oferecer um botão **Passo a passo** ao lado de **Executar** na barra do editor (`run-bar`), respeitando a seleção de texto atual.
- Mostrar sempre as **7 posições** tanto no mapa da ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`) quanto na linha do tempo da avaliação (`1º` a `7º`), destacando claramente quais cláusulas foram escritas e quais não foram usadas na consulta.
- Executar sondas somente-leitura no PGlite para exibir, em cada etapa, a contagem real de linhas/grupos e uma prévia expansível (até 5 linhas) de como os dados estão naquele ponto da avaliação.
- Proteger o banco e eventuais transações abertas do aluno durante o passo a passo (`BEGIN READ ONLY` / `SAVEPOINT` + `ROLLBACK`).
- Explicar no tradutor de erros quando um apelido definido no `SELECT` é usado cedo demais em `WHERE`, `GROUP BY` ou `HAVING`.

**Non-Goals:**
- Exibir o plano físico do otimizador (`EXPLAIN ANALYZE`, índices, Hash Join, Seq Scan) — uma nota explícita esclarece a diferença entre ordem lógica da linguagem SQL e atalhos internos do otimizador.
- Decompor `WITH` (CTEs), `UNION` / `INTERSECT` / `EXCEPT` ou comandos DML/DDL (`INSERT`, `UPDATE`, `DELETE`, `CREATE`); nesses casos, o simulador orienta o aluno de forma amigável.
- Decompor recursivamente subconsultas internas: subconsultas dentro de `FROM` ou `WHERE` são tratadas como parte interna daquela cláusula.

## Decisions

### 1. Módulos separados para análise sintática, execução das etapas e interface
```
src/sql/
  select-clauses.ts   tokens ─▶ validação + fatias das 7 cláusulas, itens do SELECT e apelidos
  select-steps.ts     cláusulas + executor ─▶ contagens, prévias (até 5 linhas) e textos das 7 etapas
src/ui/
  select-steps-view.ts  modelo das 7 etapas ─▶ DOM acessível (<details> expansíveis + dataGrid)
```
Separar `select-clauses.ts` e `select-steps.ts` do DOM permite testar toda a decomposição e todas as sondas em um PGlite real nos testes unitários, sem navegador.

### 2. Análise de cláusulas no nível zero de parênteses (`select-clauses.ts`)
Reaproveitamos `tokenize` e `splitStatements` (`src/sql/tokenizer.ts`) percorrendo os tokens com `depth === 0`:
- Aceita exatamente um comando que comece por `SELECT` e não contenha no nível zero `UNION`, `INTERSECT`, `EXCEPT`, `INTO` (antes de `FROM`) nem cláusulas de bloqueio (`FOR UPDATE`/`SHARE`). Comandos que começam por `WITH` ou outras palavras recebem um motivo específico explicado ao aluno.
- Identifica os intervalos de texto originais para `SELECT` (separando `DISTINCT` / `DISTINCT ON (...)` e a lista de expressões/apelidos), `FROM` (incluindo `JOIN ... ON / USING`), `WHERE`, `GROUP BY`, `HAVING`, `WINDOW` (se houver, para não vazar no `HAVING`), `ORDER BY` e `LIMIT` / `OFFSET` / `FETCH`.
- Extrai os apelidos definidos no `SELECT` (`expr AS apelido` ou `expr apelido`) junto da expressão original, tanto para enriquecer a explicação dos passos 5 e 6 quanto para o tradutor de erros `42703`.

### 3. Sondas intermediárias seguras para colunas duplicadas e transações (`select-steps.ts`)
- **Isolamento somente-leitura:**
  - Se `tx === "I"` (sem transação aberta): abre `BEGIN READ ONLY`, executa a consulta original e as sondas, e encerra sempre com `ROLLBACK`. Qualquer tentativa indireta de escrita é recusada pelo próprio PostgreSQL.
  - Se `tx === "T"` (transação aberta pelo aluno): cria `SAVEPOINT _neko_step`, lê os dados visíveis na transação do aluno e ao final executa sempre `ROLLBACK TO SAVEPOINT _neko_step; RELEASE SAVEPOINT _neko_step`, preservando a transação aberta mesmo se a consulta do aluno tiver erro de sintaxe ou coluna inexistente.
  - Se `tx === "E"`: informa que a transação está com erro e precisa de `ROLLBACK` antes.
- **Validação inicial sem deslocar `error.position`:** a consulta original do aluno é executada primeiro sozinha (sem prefixos concatenados). Se falhar, `explainError` recebe a posição exata para grifar o trecho no editor.
- **Construção das sondas por etapa (limite de prévia = 5 linhas):**
  1. **`1º FROM` (+ `JOIN`):** `SELECT COUNT(*) FROM <from>` e `SELECT * FROM <from> LIMIT 5`. Como `core.ts` usa `rowMode: "array"`, tabelas em `JOIN` com colunas homônimas (ex.: `cliente.nome` e `colaborador.nome`) funcionam sem erro de coluna duplicada. Sem `FROM` (ex.: `SELECT 1 + 1`), a etapa informa 1 linha virtual sem tabela.
  2. **`2º WHERE`:** quando presente, `SELECT COUNT(*) FROM <from> WHERE <where>` e `SELECT * FROM <from> WHERE <where> LIMIT 5`, calculando quantas linhas foram mantidas e quantas foram descartadas.
  3. **`3º GROUP BY`:** quando presente, conta os grupos com `SELECT COUNT(*) FROM (SELECT 1 FROM <from> [WHERE <where>] GROUP BY <groupExprs>) AS _neko_g` e monta a prévia dos grupos com `SELECT <previewGroupExprs>, COUNT(*) AS "linhas no grupo" FROM <from> [WHERE <where>] GROUP BY <groupExprs> LIMIT 5` (resolvendo referências posicionais como `GROUP BY 1` pela expressão correspondente do `SELECT`). Se não houver `GROUP BY`, mas a consulta usar agregação no todo (ex.: `SELECT COUNT(*) FROM pessoa`), explica que todas as linhas formam 1 único grupo implícito.
  4. **`4º HAVING`:** quando presente, repete a contagem e a prévia dos grupos acrescentando `HAVING <having>`, mostrando quantos grupos permaneceram e quantos saíram.
  5. **`5º SELECT` (+ `DISTINCT`):** projeta `SELECT [DISTINCT ...] <selectList> FROM ... [HAVING ...] LIMIT 5` (sem `ORDER BY`), destacando quantas colunas foram calculadas, quais apelidos (`AS`) passaram a existir aqui e, se houver `DISTINCT`, quantas linhas repetidas foram removidas.
  6. **`6º ORDER BY`:** quando presente, executa até `ORDER BY <order> LIMIT 5` e destaca quando a ordenação usa apelidos criados no 5º passo.
  7. **`7º LIMIT` / `OFFSET`:** quando presente, usa o resultado completo já validado (contagem final e até 5 primeiras linhas), explicando o corte aplicado.
- Caso uma prévia específica de agrupamento avançado (como `GROUPING SETS` / `ROLLUP`) não possa montar a grade resumida de grupos, a contagem da etapa continua funcionando e a etapa apenas omite a prévia auxiliar sem falhar a explicação inteira.

### 4. Visualização acessível na aba Resultado (`select-steps-view.ts`)
- Ao clicar em **Passo a passo**, a aba **Resultado** é selecionada e exibe:
  1. Um quadro **"Como você escreveu (5 · 1 · 2 · 3 · 4 · 6 · 7)"** listando sempre as 7 linhas na ordem escrita da linguagem SQL, cada uma com o selo da sua posição de execução (`5º`, `1º`, `2º`, `3º`, `4º`, `6º`, `7º`) e o trecho correspondente da consulta (ou *"não usado nesta consulta"* em tom discreto).
  2. A sequência **"Como o banco avalia (1º ao 7º passo)"** com os 7 passos em ordem lógica. As etapas presentes na consulta usam `<details>` / `<summary>` nativos (acessíveis por teclado e leitores de tela) que, ao abrir, mostram a grade `dataGrid` com até 5 linhas daquela etapa; a última etapa ativa pode vir aberta ou todas clicáveis sob demanda, facilitando a leitura panorâmica do funil antes de expandir cada etapa.
  3. Nota final concisa distinguindo ordem lógica do SQL e otimização física do SGBD.

### 5. Erro didático para apelido do `SELECT` usado antes do 5º passo (`src/errors/translate.ts`)
No tradutor do código `42703` (coluna inexistente), verificamos se o comando onde ocorreu o erro é um `SELECT` que define aquele identificador como apelido explícito (`AS apelido`) na lista do `SELECT` e se o token com erro está em `FROM`/`JOIN`, `WHERE`, `GROUP BY` ou `HAVING`:
- Se estiver, explicamos especificamente que aquela cláusula roda antes do `5º SELECT` (citando o número do passo da cláusula e mostrando a expressão original que pode ser repetida ali, além de lembrar que no `6º ORDER BY` o apelido já funciona).
- No erro `42803` de função de agregação no `WHERE`, acrescentamos que o `WHERE` (2º passo) filtra linhas antes do `GROUP BY` (3º passo), enquanto o `HAVING` (4º passo) filtra os grupos prontos.

## Risks / Trade-offs

- **[Consultas lentas executadas várias vezes nas sondas]** → Todas as sondas rodam dentro do mesmo worker com o limite de 10 segundos e botão **Interromper** ativo; as prévias usam `LIMIT 5`.
- **[Subconsultas com efeitos ou funções voláteis como `random()`]** → `BEGIN READ ONLY` impede escrita; entre uma sonda e outra `random()` pode variar, o que é inofensivo para fins didáticos.
- **[Aluno confunde ordem lógica com `EXPLAIN` físico]** → Nota explícita ao pé da explicação esclarece que o otimizador físico pode reordenar operações mantendo o mesmo resultado definido pela ordem lógica.
