## 1. Dados do resultado

- [x] 1.1 Incluir o tipo das colunas em `ResultSet` e testar com inteiro, decimal, data, texto, lógico e colunas de mesmo nome

## 2. Regras de sugestão

- [x] 2.1 Classificar colunas em medida, texto, data e identificador, incluindo ano, mês e dia
- [x] 2.2 Escolher rótulo, medida e tipo de gráfico, com a frase que explica a sugestão
- [x] 2.3 Devolver o motivo e a dica de SQL quando não houver gráfico: sem medida, sem rótulo, repetido, cortado, barras demais e sem valores
- [x] 2.4 Aplicar as condições da pizza e da comparação de medidas
- [x] 2.5 Tratar `NULL`, zero, negativos, `NaN`, `Infinity` e a dica de `AS`
- [x] 2.6 Testar cada cenário da spec com resultados reais do PGlite

## 3. Desenho

- [x] 3.1 Criar a função de elementos SVG, com texto sempre como texto
- [x] 3.2 Definir as cores das séries e partes e conferir contraste e distinção para daltônicos
- [x] 3.3 Desenhar número em destaque e barras simples, agrupadas e negativas
- [x] 3.4 Desenhar a linha, com datas proporcionais ao intervalo e uma ou mais medidas
- [x] 3.5 Desenhar a pizza com valor, percentual e total por escrito

## 4. Tela

- [x] 4.1 Incluir a alternância entre tabela e gráfico em cada resultado de `SELECT` com linhas
- [x] 4.2 Incluir os seletores de tipo, rótulo e medida, distinguindo colunas de mesmo nome
- [x] 4.3 Mostrar a explicação, a dica de `AS` e o aviso de linhas sem valor
- [x] 4.4 Revisar teclado, leitor de tela, rótulos longos e telas pequenas

## 5. Perguntas

- [x] 5.1 Acrescentar as três perguntas em `exemplos/minimundos.md` e atualizar os assuntos da Agenda
- [x] 5.2 Acrescentar as respostas aos testes e conferir o gráfico sugerido para cada uma

## 6. Verificação

- [x] 6.1 Criar testes de ponta a ponta: alternar, trocar opções, resultado sem gráfico, dois resultados e HTML em rótulo
- [x] 6.2 Incluir o gráfico na verificação automática de acessibilidade
- [x] 6.3 Conferir visualmente cada tipo de gráfico em janela grande, de notebook e de celular
- [x] 6.4 Atualizar o README com os gráficos e seus limites
- [x] 6.5 Rodar tipos, testes unitários, testes de ponta a ponta e build
