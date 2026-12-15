## MODIFIED Requirements

### Requirement: Explicar erros comuns em português
O sistema SHALL explicar em português, com o que aconteceu e como resolver, estes erros: sintaxe, tabela inexistente, coluna inexistente, apelido do `SELECT` usado antes da etapa 5, agregação usada no `WHERE`, chave duplicada, FK inválida, campo obrigatório vazio, texto longo demais, valor de tipo errado, comparação entre tipos diferentes, coluna fora do `GROUP BY` e transação com erro.

#### Scenario: Inserir filho sem pai
- **WHEN** o aluno insere um telefone para a pessoa 99, que não existe
- **THEN** o sistema cita a tabela, a coluna e o valor 99 e sugere criar a pessoa antes ou usar um id existente

#### Scenario: Apagar pai com filhos
- **WHEN** o aluno apaga uma pessoa que tem telefones
- **THEN** o sistema explica que há telefones ligados a ela e que eles precisam ser tratados antes

#### Scenario: Campo obrigatório
- **WHEN** o aluno insere uma pessoa com `nome` nulo
- **THEN** o sistema explica que `nome` é obrigatório em `Pessoa`

#### Scenario: Apelido do SELECT usado no WHERE ou HAVING
- **WHEN** o aluno define um apelido com `AS` no `SELECT` e tenta usá-lo no `WHERE` ou no `HAVING`
- **THEN** o sistema explica que aquela cláusula é avaliada antes do `SELECT` (5º passo), onde o apelido é criado, indica que no `ORDER BY` (6º passo) ele já funciona e sugere repetir a expressão original

#### Scenario: Função de agregação no WHERE
- **WHEN** o aluno usa `COUNT`, `SUM` ou outra função de agregação dentro do `WHERE`
- **THEN** o sistema explica que o `WHERE` (2º passo) filtra linhas antes do `GROUP BY` (3º passo) e orienta a usar `HAVING` (4º passo)
