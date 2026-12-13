## ADDED Requirements

### Requirement: Perguntas que rendem gráfico
Cada exemplo pronto SHALL ter ao menos uma pergunta de prática cujo resultado possa ser visto como gráfico, usando os dados já existentes do exemplo.

#### Scenario: Pergunta da Agenda
- **WHEN** o aluno responde quantos telefones há de cada tipo
- **THEN** o resultado tem uma linha por tipo e o gráfico sugerido é o de barras, com a pizza como opção

#### Scenario: Pergunta do Marketplace
- **WHEN** o aluno responde quanto a loja faturou em cada mês, sem contar pedidos cancelados, com uma coluna de data para o mês
- **THEN** o resultado tem mais de um mês e o gráfico sugerido é o de linha

#### Scenario: Pergunta da Logística
- **WHEN** o aluno responde quantas entregas há em cada situação
- **THEN** o resultado tem uma linha por situação e o gráfico sugerido é o de barras, com a pizza como opção
