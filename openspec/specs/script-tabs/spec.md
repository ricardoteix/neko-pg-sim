# script-tabs Specification

## Purpose
Manter vários scripts `.sql` abertos sobre o mesmo banco, cada um com seu texto e seu resultado.
## Requirements
### Requirement: Manter múltiplos scripts SQL abertos no mesmo banco
O sistema SHALL oferecer uma barra de abas acima do editor que permita manter até 12 scripts `.sql` abertos simultaneamente (com até 256 KB somados em UTF-8), todos executando sobre o mesmo banco de dados do trabalho atual.

#### Scenario: Criar novo script e executar no mesmo banco
- **WHEN** o aluno cria uma tabela na primeira aba, clica para criar um novo script e executa um `INSERT` ou `SELECT` nessa segunda aba
- **THEN** a segunda aba enxerga e altera a mesma tabela criada na primeira aba

#### Scenario: Preservar histórico de edição e seleção por aba
- **WHEN** o aluno escreve comandos diferentes em duas abas e alterna entre elas
- **THEN** cada aba mantém seu próprio texto, cursor, seleção e histórico de desfazer (`Ctrl+Z`)

#### Scenario: Limite de 12 scripts
- **WHEN** já existem 12 scripts abertos
- **THEN** a opção de criar novo script fica desativada informando o limite de 12 scripts

### Requirement: Lembrar o resultado de cada aba de script
Cada aba de script SHALL lembrar o último resultado exibido na aba Resultado (tabela, gráfico, erro ou passo a passo) enquanto a página estiver aberta, restaurando-o ao voltar para aquela aba.

#### Scenario: Alternar entre abas com resultados diferentes
- **WHEN** o aluno executa `SELECT * FROM departamento` na aba 1, executa `SELECT * FROM produto` na aba 2 e volta para a aba 1
- **THEN** a aba Resultado volta a exibir o resultado de `departamento` da aba 1, e ao retornar à aba 2 volta a exibir o resultado de `produto`

### Requirement: Abrir arquivos .sql locais em abas
O sistema SHALL permitir carregar um ou mais arquivos `.sql` do computador como novas abas de script, usando o nome de cada arquivo e respeitando os limites de 12 abas e 256 KB no total.

#### Scenario: Carregar arquivo .sql válido
- **WHEN** o aluno escolhe "Abrir .sql" e seleciona o arquivo `01-tabelas.sql`
- **THEN** o sistema cria e ativa uma aba chamada `01-tabelas.sql` com o conteúdo do arquivo

#### Scenario: Arquivo que excede o limite de tamanho
- **WHEN** o aluno tenta abrir um arquivo `.sql` que faz o total dos scripts passar de 256 KB
- **THEN** o sistema recusa o arquivo, informa o limite de 256 KB e mantém as abas atuais intactas

### Requirement: Renomear e fechar abas de script
O sistema SHALL permitir renomear qualquer aba de script (garantindo a extensão `.sql` e nomes únicos entre as abas abertas) e fechar abas quando houver mais de uma aberta, pedindo confirmação apenas se a aba tiver conteúdo escrito.

#### Scenario: Renomear aba
- **WHEN** o aluno renomeia `script-1.sql` para `consultas`
- **THEN** a aba passa a chamar-se `consultas.sql` sem alterar seu conteúdo nem seu resultado

#### Scenario: Fechar aba com conteúdo
- **WHEN** há duas abas abertas e o aluno clica para fechar uma aba que contém SQL escrito
- **THEN** o sistema pede confirmação antes de fechá-la e mantém a aba caso o aluno cancele

#### Scenario: Fechar aba vazia
- **WHEN** há duas abas abertas e o aluno clica para fechar uma aba vazia
- **THEN** a aba fecha imediatamente sem pedir confirmação

