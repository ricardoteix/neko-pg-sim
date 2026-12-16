# workspace-persistence Specification

## Purpose
Manter o trabalho do aluno no próprio navegador, sem cadastro e sem enviar dados a servidores.
## Requirements
### Requirement: Manter o trabalho no navegador
O sistema SHALL manter o banco, o modelo (quando houver), todas as abas de script (com seus nomes e textos) e a aba ativa entre visitas no mesmo navegador, migrando automaticamente trabalhos salvos com editor único.

#### Scenario: Fechar e voltar com vários scripts
- **WHEN** o aluno cria e renomeia duas abas de script, fecha a página e volta depois
- **THEN** as duas abas, seus nomes, seus textos e a aba que estava ativa continuam lá

#### Scenario: Trabalho salvo antes das abas de script
- **WHEN** o aluno abre o simulador tendo um texto salvo no formato antigo de editor único
- **THEN** esse texto aparece intacto na aba `script-1.sql`

#### Scenario: Banco salvo não abre
- **WHEN** o banco salvo não pode ser aberto
- **THEN** o sistema mantém o modelo (quando houver) e todas as abas de script e oferece recriar o banco em seu estado inicial

### Requirement: Restaurar os dados iniciais
O sistema SHALL permitir voltar ao estado inicial do banco, após confirmação, sem apagar nenhuma aba de script nem seus textos. Em trabalhos com modelo importado, a ação SHALL chamar-se "Restaurar dados" e recriar as tabelas e os dados iniciais; em bancos criados do zero, a ação SHALL chamar-se "Limpar banco" e apagar todas as tabelas, views e dados criados.

#### Scenario: Recuperar de um erro mantendo todas as abas
- **WHEN** o aluno tem múltiplos scripts abertos, apaga uma tabela por engano e confirma "Restaurar dados"
- **THEN** o banco volta ao estado inicial e todas as abas de script permanecem com seus textos

### Requirement: Baixar o SQL escrito
O sistema SHALL permitir baixar, pelo menu principal, tanto o script da aba ativa (usando o nome `.sql` dessa aba) quanto um arquivo `.sql` único reunindo todos os scripts abertos na ordem das abas.

#### Scenario: Baixar o script da aba ativa
- **WHEN** a aba ativa se chama `02-consultas.sql` e o aluno escolhe "Meu SQL (02-consultas.sql)" no menu
- **THEN** o navegador baixa `02-consultas.sql` em UTF-8 com o texto da aba ativa

#### Scenario: Baixar todos os scripts juntos
- **WHEN** há dois ou mais scripts abertos com conteúdo e o aluno escolhe "Todos os scripts (.sql)" no menu
- **THEN** o navegador baixa um arquivo `.sql` em UTF-8 contendo os scripts na ordem das abas, identificados pelo nome de cada aba

#### Scenario: Todos os scripts indisponível com apenas uma aba
- **WHEN** há apenas uma aba de script aberta e o aluno abre o menu principal
- **THEN** "Todos os scripts (.sql)" aparece desativada explicando que há apenas um script aberto

### Requirement: Funcionar sem armazenamento
Quando o armazenamento do navegador não estiver disponível, o sistema SHALL usar um banco em memória e MUST avisar que o trabalho será perdido ao fechar.

#### Scenario: Armazenamento bloqueado
- **WHEN** o navegador nega acesso ao IndexedDB
- **THEN** o aluno consegue usar o simulador e vê o aviso

### Requirement: Evitar conflito entre abas
O sistema MUST impedir que duas abas usem o mesmo banco ao mesmo tempo.

#### Scenario: Segunda aba
- **WHEN** o aluno abre o simulador em uma segunda aba
- **THEN** ela informa que o trabalho já está aberto em outra aba e não abre o banco

### Requirement: Manter os dados no dispositivo
O sistema MUST NOT enviar modelos, SQL ou dados do aluno a nenhum servidor.

#### Scenario: Uso após o carregamento
- **WHEN** o aluno importa um arquivo e executa comandos
- **THEN** nenhuma requisição de rede contém o modelo, o SQL ou os dados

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

### Requirement: Explicar ausência de carga inicial em banco do zero
Em um banco criado do zero, as ações do menu para baixar a criação e os dados iniciais SHALL aparecer desativadas informando que o banco começou vazio, enquanto o download do SQL do editor permanece disponível.

#### Scenario: Abrir menu em banco do zero
- **WHEN** o aluno abre o menu principal em um banco criado do zero
- **THEN** "Criação + dados iniciais", "Só a criação das tabelas" e "Só os dados iniciais" aparecem desativadas informando que o banco começou vazio

