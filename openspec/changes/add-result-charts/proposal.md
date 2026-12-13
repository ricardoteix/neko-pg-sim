## Why

Uma grade de números responde à consulta, mas nem sempre deixa claro o que eles dizem. Ver o mesmo resultado como gráfico ajuda o aluno iniciante a comparar valores e a perceber o efeito de `GROUP BY`, `ORDER BY` e `AS`.

## What Changes

- Cada resultado de `SELECT` ganha a opção de alternar entre **Tabela** e **Gráfico**. A tabela continua sendo a visão inicial.
- O simulador sugere o gráfico pelo tipo das colunas e pela quantidade de linhas, com uma frase que explica a sugestão.
- Tipos de gráfico: número em destaque, barras (simples e agrupadas), linha e pizza.
- O aluno pode trocar o tipo, o rótulo e a medida. Só aparecem opções que funcionam para aquele resultado.
- Quando não há gráfico possível, o simulador diz por quê e o que tentar no SQL.
- Três perguntas novas, uma por exemplo, com resultado que rende gráfico.

O gráfico nunca soma linhas por conta própria nem desenha um resultado cortado em 500 linhas: agrupar e limitar é trabalho do SQL do aluno.

Fora desta mudança: dispersão, histograma, exportar imagem, zoom, gráfico na aba de dados das tabelas, guardar a escolha entre execuções e ensino de visualização de dados.

## Capabilities

### New Capabilities
- `result-charts`: ver o resultado de uma consulta como gráfico, com sugestão e explicação.

### Modified Capabilities
- `sample-data`: cada exemplo passa a ter ao menos uma pergunta cujo resultado rende gráfico.

## Impact

- **Código:** `src/engine/` passa a informar o tipo das colunas; regras e desenho ficam em um módulo novo; `src/ui/results.ts` ganha a alternância.
- **Exemplos:** perguntas em `exemplos/minimundos.md` e respostas em `tests/unit/examples.test.ts`. Modelos e dados não mudam.
- **Dependências:** nenhuma nova. Os gráficos são SVG próprio, compatível com a CSP atual.
- **Dados salvos:** nenhum impacto em trabalhos existentes.
