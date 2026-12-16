## 1. Análise das cláusulas do SELECT e erros didáticos

- [x] 1.1 Criar `src/sql/select-clauses.ts` para validar um único `SELECT` direto, fatiar as 7 cláusulas no nível zero de parênteses (`SELECT`/`DISTINCT`, `FROM`/`JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`/`OFFSET`) e extrair itens e apelidos (`AS`)
- [x] 1.2 Atualizar `src/errors/translate.ts` para explicar apelidos do `SELECT` usados em cláusulas anteriores ao 5º passo (`42703`) e contextualizar agregação no `WHERE` (`42803`) pela ordem lógica
- [x] 1.3 Testar `select-clauses.ts` e as novas traduções de erro em `tests/unit/`

## 2. Execução segura das 7 etapas no PGlite

- [x] 2.1 Criar `src/sql/select-steps.ts` para montar e executar em modo somente-leitura (`BEGIN READ ONLY` ou `SAVEPOINT` + `ROLLBACK`) a validação da consulta, as contagens intermediárias e as prévias de até 5 linhas para as 7 etapas (incluindo grupos em `GROUP BY`/`HAVING`, `GROUP BY` posicional, `DISTINCT`, `JOIN` com colunas homônimas e `SELECT` sem `FROM`)
- [x] 2.2 Testar `select-steps.ts` em um PGlite real cobrindo funil completo, cláusulas ausentes, zero linhas, colunas duplicadas em `JOIN`, preservação de transação aberta e bloqueio de efeitos colaterais

## 3. Interface: botão Passo a passo e visualização das 7 etapas

- [x] 3.1 Criar `src/ui/select-steps-view.ts` e estilos em `src/style.css` exibindo o mapa da ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`), os 7 passos em ordem lógica com `<details>` expansíveis + `dataGrid` de até 5 linhas e a nota sobre o otimizador
- [x] 3.2 Adicionar o botão "Passo a passo" ao lado de "Executar" em `src/app.ts`, respeitando texto selecionado, estado de transação e destaque de erros no editor

## 4. Verificação e documentação

- [x] 4.1 Adicionar testes de ponta a ponta e verificação `axe-core` em `tests/e2e/simulator.spec.ts` para o botão "Passo a passo", prévia expansível por etapa, seleção parcial e avisos para comandos não suportados
- [x] 4.2 Atualizar o `README.md` documentando o recurso "Passo a passo"
- [x] 4.3 Executar `npm run typecheck`, `npm test`, `npm run test:e2e` e `npm run build`
