# result-charts Specification

## Purpose
Mostrar o resultado de uma consulta como gráfico quando isso ajuda a entendê-lo, sem esconder a tabela.
## Requirements
### Requirement: Alternar entre tabela e gráfico
O sistema SHALL oferecer, em cada resultado de `SELECT` com ao menos uma linha, a alternância entre tabela e gráfico, e SHALL mostrar a tabela primeiro.

#### Scenario: Ver como gráfico
- **WHEN** o aluno executa um `SELECT` com linhas e escolhe "Gráfico"
- **THEN** o gráfico sugerido substitui a tabela daquele resultado, sem executar o SQL de novo

#### Scenario: Voltar à tabela
- **WHEN** o aluno escolhe "Tabela"
- **THEN** a grade volta a aparecer com as mesmas linhas

#### Scenario: Vários resultados
- **WHEN** uma execução devolve dois resultados e o aluno muda o primeiro para gráfico
- **THEN** o segundo continua como tabela

#### Scenario: Sem alternância
- **WHEN** o comando não é um `SELECT` ou não devolve linhas
- **THEN** a opção de gráfico não aparece

### Requirement: Reconhecer o papel das colunas
O sistema SHALL classificar cada coluna pelo tipo informado pelo banco, e não pela aparência do texto. Colunas numéricas são medidas, exceto quando têm o nome de uma PK ou FK do banco ou representam ano, mês ou dia: nesses casos elas só servem de rótulo.

#### Scenario: Texto que parece número
- **WHEN** o resultado traz `cpf`, uma coluna de texto só com dígitos
- **THEN** `cpf` não é oferecida como medida

#### Scenario: Identificador
- **WHEN** o resultado traz `id_rota` e duas colunas de quantidade, sem coluna de texto ou data
- **THEN** `id_rota` é usada como rótulo e nunca como medida

#### Scenario: Ano guardado como inteiro
- **WHEN** o resultado traz `ano_conclusao` e uma contagem
- **THEN** o ano é o rótulo e a contagem é a medida

### Requirement: Sugerir o gráfico
O sistema SHALL sugerir um gráfico conforme o resultado e SHALL explicar a sugestão em uma frase curta. Uma linha com medida sugere número em destaque; data sem repetição com medida sugere linha; outro rótulo sem repetição com medida sugere barras. Havendo mais de um rótulo sem repetição, a preferência SHALL ser texto, depois data e depois identificador.

#### Scenario: Um único número
- **WHEN** o aluno executa `SELECT COUNT(*) FROM pedido`
- **THEN** o sistema sugere o número em destaque

#### Scenario: Categorias
- **WHEN** o resultado tem o nome do departamento e a quantidade de colaboradores
- **THEN** o sistema sugere barras e explica que há um rótulo e um número

#### Scenario: Datas
- **WHEN** o resultado tem uma data diferente por linha e uma medida
- **THEN** o sistema sugere linha, com as datas em ordem e espaçadas conforme o intervalo entre elas

#### Scenario: Nomes repetidos com identificador
- **WHEN** duas pessoas têm o mesmo nome e o resultado também traz o identificador de cada uma
- **THEN** o sistema usa o identificador como rótulo

### Requirement: Explicar a falta de gráfico
Quando não houver gráfico adequado, o sistema SHALL dizer o motivo e SHALL indicar o que o aluno pode mudar no SQL.

#### Scenario: Sem medida
- **WHEN** o resultado só tem textos e identificadores
- **THEN** o sistema informa que não há quantidade para desenhar e sugere `COUNT(*)` com `GROUP BY`

#### Scenario: Sem rótulo
- **WHEN** o resultado tem várias linhas e só medidas
- **THEN** o sistema sugere incluir uma coluna que identifique cada linha

#### Scenario: Rótulo repetido
- **WHEN** todos os rótulos possíveis se repetem em mais de uma linha
- **THEN** o sistema não soma os valores, cita um rótulo repetido e sugere agrupar com `GROUP BY`

#### Scenario: Resultado cortado
- **WHEN** o resultado tem mais de 500 linhas
- **THEN** o sistema informa que o gráfico ficaria incompleto e sugere agrupar ou filtrar

#### Scenario: Barras demais
- **WHEN** o resultado pede barras e tem mais de 30 linhas
- **THEN** o sistema sugere agrupar ou usar `ORDER BY` com `LIMIT`

#### Scenario: Medida sem valores
- **WHEN** todos os valores da medida são `NULL`
- **THEN** o sistema informa que não há valores para desenhar

### Requirement: Ajustar o gráfico
O sistema SHALL permitir trocar o tipo, o rótulo e a medida, oferecendo só as opções válidas para o resultado.

#### Scenario: Trocar a medida
- **WHEN** o resultado tem `preco` e `estoque` e o aluno escolhe `estoque`
- **THEN** o gráfico passa a mostrar o estoque, sem executar o SQL de novo

#### Scenario: Rótulo escolhido se repete
- **WHEN** o aluno escolhe um rótulo com valores repetidos
- **THEN** o sistema mostra a explicação de rótulo repetido e mantém as opções à vista

#### Scenario: Colunas com o mesmo nome
- **WHEN** o resultado tem duas medidas chamadas `sum`
- **THEN** as opções distinguem uma da outra e cada uma mostra seus próprios valores

### Requirement: Comparar medidas no mesmo gráfico
O sistema SHALL oferecer duas ou três medidas juntas somente quando todas forem inteiras ou todas decimais e o maior valor absoluto de uma não passar de 10 vezes o de outra. Nos demais casos SHALL mostrar uma medida por vez.

#### Scenario: Previsto e entregue
- **WHEN** o resultado tem `qtd_pacotes_prevista` e `entregues` por rota, em escalas próximas
- **THEN** o sistema sugere barras agrupadas com legenda

#### Scenario: Escalas diferentes
- **WHEN** o resultado tem por mês a contagem de pedidos e o total vendido
- **THEN** o sistema mostra só a primeira medida e deixa a outra como opção

### Requirement: Pizza só quando fizer sentido
O sistema SHALL oferecer a pizza como opção, nunca como primeira sugestão, para um rótulo que não seja data e uma medida com 2 a 6 partes, sem valores negativos e com ao menos duas partes maiores que zero. Cada parte SHALL trazer seu valor e percentual por escrito.

#### Scenario: Poucas partes
- **WHEN** o resultado tem três tipos de telefone e suas contagens
- **THEN** a pizza aparece como opção e mostra o valor e o percentual de cada tipo

#### Scenario: Partes demais
- **WHEN** o resultado tem sete produtos
- **THEN** a pizza não aparece como opção

#### Scenario: Valor negativo
- **WHEN** uma das partes tem valor negativo
- **THEN** a pizza não aparece como opção

### Requirement: Representar o resultado com fidelidade
O gráfico SHALL mostrar os valores com o mesmo texto da tabela, SHALL seguir a ordem das linhas, salvo no gráfico de linha, e SHALL usar o zero como base das barras. Uma medida `NULL` MUST ficar de fora com aviso, sem virar zero.

#### Scenario: Ordem das barras
- **WHEN** o aluno usa `ORDER BY total DESC`
- **THEN** as barras aparecem da maior para a menor

#### Scenario: NULL na medida
- **WHEN** uma pessoa não tem idade
- **THEN** ela não aparece no gráfico e o sistema avisa que há uma linha sem valor

#### Scenario: Zero
- **WHEN** um departamento tem zero colaboradores
- **THEN** ele aparece no gráfico com o valor 0

#### Scenario: NULL no rótulo
- **WHEN** o resultado agrupa clientes por cidade e há um grupo sem cidade
- **THEN** o gráfico de barras mostra esse grupo com o rótulo `NULL`

#### Scenario: Data ausente
- **WHEN** uma linha não tem data em um gráfico de linha
- **THEN** ela fica de fora e entra no aviso de linhas sem valor

### Requirement: Nomear a medida
O gráfico SHALL usar o nome da coluna como título da medida. Quando esse nome for o padrão de uma função ou expressão, o sistema SHALL sugerir o uso de `AS`.

#### Scenario: Coluna sem apelido
- **WHEN** a medida se chama `count` por falta de apelido
- **THEN** o sistema mostra uma dica de como nomeá-la com `AS`

#### Scenario: Coluna com apelido
- **WHEN** a medida se chama `total`
- **THEN** a dica não aparece

### Requirement: Gráfico acessível e seguro
O gráfico SHALL ter descrição em texto, SHALL ser operado por teclado, MUST diferenciar séries e partes também por texto e MUST exibir rótulos como texto, sem interpretar HTML.

#### Scenario: Leitor de tela
- **WHEN** o leitor de tela chega ao gráfico
- **THEN** ele anuncia o tipo, a medida e o rótulo, e os valores seguem disponíveis na tabela

#### Scenario: HTML em um rótulo
- **WHEN** um rótulo contém `<img src=x onerror=alert(1)>`
- **THEN** o gráfico mostra esse texto e nenhum script é executado

#### Scenario: Tela pequena
- **WHEN** o gráfico é visto em um celular
- **THEN** rótulos e valores continuam legíveis, sem rolagem horizontal da página

