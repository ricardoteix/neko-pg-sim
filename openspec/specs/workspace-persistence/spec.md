# workspace-persistence Specification

## Purpose
Manter o trabalho do aluno no próprio navegador, sem cadastro e sem enviar dados a servidores.

## Requirements
### Requirement: Manter o trabalho no navegador
O sistema SHALL manter o banco, o modelo e o texto do editor entre visitas no mesmo navegador.

#### Scenario: Fechar e voltar
- **WHEN** o aluno insere uma pessoa, fecha a página e volta depois
- **THEN** a pessoa inserida e o texto do editor continuam lá

#### Scenario: Banco salvo não abre
- **WHEN** o banco salvo não pode ser aberto
- **THEN** o sistema mantém o modelo e o texto do editor e oferece recriar o banco com os dados iniciais

### Requirement: Restaurar os dados iniciais
O sistema SHALL permitir voltar às tabelas e aos dados iniciais do modelo, após confirmação, sem apagar o texto do editor.

#### Scenario: Recuperar de um erro
- **WHEN** o aluno apaga uma tabela por engano e confirma "Restaurar dados"
- **THEN** o banco volta ao estado logo após a importação e o texto do editor permanece

### Requirement: Baixar o SQL escrito
O sistema SHALL permitir baixar o texto do editor como arquivo `.sql`.

#### Scenario: Baixar
- **WHEN** o aluno clica em "Baixar SQL"
- **THEN** o navegador baixa um arquivo `.sql` em UTF-8 com o texto do editor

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

