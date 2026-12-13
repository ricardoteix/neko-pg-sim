## MODIFIED Requirements

### Requirement: Baixar o SQL escrito
O sistema SHALL permitir baixar o texto do editor como arquivo `.sql`, com um nome que o distinga dos demais arquivos SQL.

#### Scenario: Baixar
- **WHEN** o aluno escolhe "Meu SQL (editor)" no menu
- **THEN** o navegador baixa um arquivo `.sql` em UTF-8 com o texto do editor

## ADDED Requirements

### Requirement: Baixar as tabelas e os dados iniciais
O sistema SHALL permitir baixar, em arquivos `.sql`, a criação das tabelas e os dados iniciais, juntos ou separados. O nome de cada ação e o comentário no início do arquivo MUST deixar claro que as mudanças feitas pelo aluno não estão incluídas.

#### Scenario: Criação e dados juntos
- **WHEN** o aluno baixa "Criação + dados iniciais" e executa o arquivo em um banco PostgreSQL vazio
- **THEN** o banco fica com as mesmas tabelas, chaves, views e linhas de quando o modelo foi aberto

#### Scenario: Arquivos separados
- **WHEN** o aluno executa "Só a criação" e depois "Só os dados iniciais" em um banco vazio
- **THEN** o resultado é igual ao do arquivo único

#### Scenario: Dados alterados no simulador
- **WHEN** o aluno altera uma linha e baixa "Criação + dados iniciais"
- **THEN** o arquivo traz o valor inicial, e o comentário no início avisa que ele não inclui mudanças

#### Scenario: Comentário com título do modelo
- **WHEN** o título do modelo tem quebra de linha ou trechos de SQL
- **THEN** o título fica inteiro dentro do comentário e nada dele é executado

#### Scenario: Banco que não abre
- **WHEN** o banco salvo não pôde ser aberto
- **THEN** os arquivos de criação e de dados iniciais continuam disponíveis

#### Scenario: Trabalho salvo em versão anterior
- **WHEN** o aluno volta a um trabalho salvo antes desta mudança
- **THEN** o arquivo único está disponível, e os separados também, sempre que for possível distinguir a criação dos dados
