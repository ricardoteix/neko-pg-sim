# sample-data Specification

## Purpose
Preencher as tabelas com dados fictícios, úteis para praticar e iguais para toda a turma.
## Requirements
### Requirement: Dados próprios dos exemplos
Cada exemplo pronto SHALL ter dados escritos à mão que deem resultado a todas as suas perguntas de prática.

#### Scenario: Pergunta sobre ausência
- **WHEN** o aluno responde corretamente a "Quem não tem nenhum e-mail cadastrado?" na Agenda
- **THEN** a consulta devolve pelo menos uma pessoa

### Requirement: Gerar dados fictícios
Ao importar um modelo, o sistema SHALL oferecer dados fictícios, como opção padrão, ou tabelas vazias.

#### Scenario: Importar com dados
- **WHEN** o aluno importa um modelo e mantém a opção padrão
- **THEN** cada tabela que puder ser preenchida recebe até 10 linhas

#### Scenario: Importar sem dados
- **WHEN** o aluno escolhe tabelas vazias
- **THEN** as tabelas são criadas sem nenhuma linha

### Requirement: Respeitar as restrições do modelo
Os dados gerados MUST respeitar PKs, FKs simples e compostas, `UNIQUE`, `NOT NULL` e o tamanho das colunas.

#### Scenario: Chave estrangeira composta
- **WHEN** uma tabela referencia outra por duas colunas
- **THEN** cada par gerado existe na tabela referenciada

#### Scenario: Relação 1:1
- **WHEN** uma FK também é única ou é a PK inteira da tabela
- **THEN** nenhum valor se repete e a tabela recebe no máximo uma linha por registro pai

#### Scenario: Próximo valor automático
- **WHEN** o aluno insere uma linha sem informar uma PK `SERIAL` após a geração
- **THEN** o banco atribui um número ainda não usado

### Requirement: Dados iguais para a turma
O sistema SHALL gerar exatamente os mesmos dados para modelos com as mesmas tabelas, colunas e FKs.

#### Scenario: Dois alunos, um modelo
- **WHEN** dois alunos importam o mesmo modelo em computadores e dias diferentes
- **THEN** os dados gerados são idênticos

#### Scenario: Mudança só visual
- **WHEN** o modelo muda apenas em posições, cores ou notas
- **THEN** os dados gerados não mudam

### Requirement: Dados úteis para aprender
O sistema SHALL gerar situações que diferenciem consultas comuns.

#### Scenario: Pai sem filhos
- **WHEN** uma tabela pai com mais de uma linha tem uma tabela filha em relação 1:N
- **THEN** pelo menos um registro pai fica sem filhos naquela relação

#### Scenario: Colunas opcionais
- **WHEN** uma coluna aceita `NULL` e a tabela tem ao menos cinco linhas
- **THEN** a coluna tem pelo menos um `NULL` e pelo menos um valor preenchido

### Requirement: Dados claramente falsos
Os dados fictícios MUST NOT conter documentos válidos nem contatos reais.

#### Scenario: Contatos e documentos
- **WHEN** o sistema gera e-mail, CPF ou CNPJ
- **THEN** o e-mail usa o domínio `exemplo.com` e os documentos têm dígitos verificadores inválidos

### Requirement: Tolerar tabelas que não podem ser geradas
O sistema SHALL manter o banco utilizável quando não souber preencher uma tabela.

#### Scenario: Tipo sem gerador
- **WHEN** uma coluna obrigatória tem um tipo sem regra de geração
- **THEN** essa tabela e as que dependem obrigatoriamente dela ficam vazias, com aviso, e as demais são preenchidas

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

