## Context

Os resultados chegam à tela como texto, sem o tipo das colunas: `toResultSet` (`src/engine/core.ts`) guarda só o nome, embora o PGlite informe também `dataTypeID`. A tela recebe no máximo 500 linhas. O projeto não usa framework nem `innerHTML`, e a CSP só aceita recursos do próprio site.

Doze consultas foram executadas nos dados dos três exemplos antes desta proposta:

| Observação | Consequência |
|---|---|
| `COUNT` e `SUM` trazem tipos próprios (`int8`, `numeric`) | O tipo basta para achar medidas |
| `vw_andamento_rota` não tem texto, só `id_rota` | O identificador precisa servir de rótulo |
| Pedidos por mês: 3 na contagem e 1343.50 na soma | Medidas de escalas diferentes não podem dividir o eixo |
| `preco` (decimal) e `estoque` (inteiro) têm escalas próximas, mas são coisas diferentes | A escala sozinha não basta para agrupar |
| Há idade `NULL` e departamento com 0 pessoas | `NULL` e zero precisam de tratamento distinto |
| Sem `AS`, a medida se chama `count` ou `sum` | Cabe uma dica sobre apelidos |

## Goals / Non-Goals

**Goals:**
- Ajudar o aluno a entender o próprio resultado, sem configurar nada.
- Nunca mostrar um gráfico que contradiga a tabela.
- Manter as regras de sugestão testáveis sem navegador.

**Non-Goals:**
- Ser uma ferramenta de visualização ou ensinar a escolher gráficos.
- Adivinhar a unidade das medidas (reais, pessoas, anos).
- Dispersão, histograma, exportação, zoom e gráfico na aba de dados.

## Decisions

### 1. Tipo das colunas junto do resultado
`ResultSet` ganha `types: number[]`, paralelo a `fields`. `fields` continua como está, e a grade e os testes atuais não mudam.
**Alternativas:** inferir pelo texto (CPF e telefone virariam números); mudar `fields` para objetos (mexe em mais código sem ganho).

### 2. Regras em função pura, desenho separado
```
src/chart/
  suggest.ts   resultado + esquema + escolhas ─▶ gráfico, opções e motivo
  draw.ts      gráfico ─▶ SVG
src/ui/
  chart-view.ts  alternância, seletores e avisos
```
`suggest.ts` não toca no DOM e cobre todas as regras da spec com testes unitários. Ela devolve sempre um gráfico ou um motivo, nunca um erro.

### 3. Reconhecer identificadores pelo esquema
Uma coluna numérica com o nome de alguma PK ou FK do banco é identificador. Ano, mês e dia são reconhecidos pelos nomes `ano`, `mes`, `dia` ou pelos prefixos `ano_`, `mes_`, `dia_`. Assim `ano_conclusao` é rótulo e `anos_de_casa` continua medida.
**Alternativa:** consultar a origem de cada coluna; o PGlite devolve só nome e tipo.

### 4. Agrupar medidas só quando são parecidas
Exige a mesma família (todas inteiras ou todas decimais) e maiores valores absolutos com razão de até 10. Medidas só com zeros não entram na conta da razão. O seletor de medida lista cada coluna e, quando possível, a opção "Comparar", que reúne as medidas compatíveis. Com mais de três medidas, a opção não aparece.
**Alternativa:** dois eixos, que confundem até leitores experientes.

### 5. SVG próprio
São quatro desenhos simples. Uma função irmã de `h()` cria elementos SVG com `createElementNS`, e todo texto entra como texto.
**Alternativa:** biblioteca de gráficos, com mais peso, estilos e riscos com a CSP, para recursos que não usaremos.

### 6. Barras horizontais com valor escrito
Rótulos longos, como nomes de produtos, cabem melhor na horizontal, e o valor ao lado da barra dispensa ler eixo. O valor é o texto do Postgres, igual ao da tabela; a conversão para número serve só para calcular tamanhos. Percentuais da pizza são calculados na tela e aparecem em formato brasileiro, com uma casa.

### 7. Só o resultado atual
A escolha entre tabela e gráfico vale para aquele resultado e some na próxima execução. Assim o aluno sempre vê primeiro o que o banco devolveu, e nada novo precisa ser salvo.

### 8. Perguntas novas no fim de cada lista
As perguntas atuais mantêm o número. As novas são:
1. Agenda: quantos telefones há de cada tipo?
2. Marketplace: quanto a loja faturou em cada mês, sem contar pedidos cancelados?
3. Logística: em que situação estão as entregas, e quantas há em cada uma?

Cada uma convida a ver o resultado como gráfico. A da Agenda traz o primeiro `GROUP BY` ao nível 1, o que deve constar dos assuntos do exemplo. A do Marketplace indica `date_trunc`, que o aluno ainda não viu.

## Risks / Trade-offs

- [Um apelido esconde o identificador: `id_cliente AS codigo`] → O aluno pode trocar o rótulo e a medida.
- [Uma medida real tem o nome de uma PK ou FK] → Ela só serve de rótulo; um apelido com `AS` resolve.
- [Pizza de valores que não se somam, como idades ou médias] → Não dá para detectar pelo tipo. Ela nunca é a primeira sugestão e informa o total usado.
- [Números enormes perdem precisão ao virar número do JavaScript] → Afeta só o tamanho do desenho; o texto é o original.
- [`NaN` e `Infinity`] → Tratados como linhas sem valor.
- [Mês como texto, por `to_char`, sugere barras em vez de linha] → Aceitável: a ordem das linhas é respeitada. A pergunta orienta a usar `date_trunc`.
- [Regras demais para quem mantém] → Todas ficam em um arquivo, com um teste por cenário da spec.

## Migration Plan

Sem migração: nada é gravado de forma diferente. Para voltar atrás, basta reverter o commit. Quem já tem um exemplo aberto vê as perguntas novas ao recarregar, pois elas vêm do site e os dados não mudam.

## Open Questions

Nenhuma que impeça a implementação.
