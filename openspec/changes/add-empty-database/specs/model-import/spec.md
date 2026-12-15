## ADDED Requirements

### Requirement: Criar banco vazio do zero
O sistema SHALL permitir iniciar um banco PostgreSQL vazio, sem escolher um exemplo nem importar um modelo `.nkm`, tanto pela janela inicial quanto pelo menu principal.

#### Scenario: Começar do zero na primeira visita
- **WHEN** o aluno abre o simulador sem trabalho salvo e escolhe "Começar com um banco vazio"
- **THEN** o sistema cria um banco sem tabelas nem views, exibe "Banco vazio" no cabeçalho e habilita o editor para comandos SQL

#### Scenario: Novo banco vazio pelo menu principal
- **WHEN** o aluno escolhe "Novo banco vazio" no menu principal e confirma a substituição do trabalho atual
- **THEN** o sistema substitui o banco atual por um banco sem tabelas e coloca o comentário inicial no editor

### Requirement: Exportar modelo de um banco criado do zero
Em um banco criado do zero que já possua pelo menos uma tabela ou view, o sistema SHALL permitir baixar o modelo lógico correspondente como `.nkm`, copiar seu link para o simulador e abri-lo no Neko Model. Enquanto o banco não tiver tabelas nem views, essas ações SHALL aparecer desativadas com o motivo por escrito.

#### Scenario: Banco vazio ainda sem tabelas
- **WHEN** o banco foi criado do zero, ainda não tem tabelas e o aluno abre o menu principal
- **THEN** "Baixar modelo (.nkm)", "Copiar link do modelo" e "Abrir no Neko Model" aparecem desativadas informando que é preciso criar pelo menos uma tabela primeiro

#### Scenario: Banco do zero após criar tabelas
- **WHEN** o aluno cria tabelas com `CREATE TABLE` em um banco do zero e escolhe "Baixar modelo (.nkm)"
- **THEN** o navegador baixa um arquivo `.nkm` válido contendo as tabelas criadas

## MODIFIED Requirements

### Requirement: Confirmar substituição do trabalho
O sistema MUST pedir confirmação antes de substituir um trabalho existente por outro modelo ou por um novo banco vazio.

#### Scenario: Link com trabalho existente
- **WHEN** o aluno abre um link e já tem um trabalho salvo
- **THEN** o sistema só substitui o banco depois da confirmação

#### Scenario: Novo banco vazio com trabalho existente
- **WHEN** o aluno já tem um trabalho aberto e escolhe criar um banco vazio
- **THEN** o sistema pede confirmação antes de apagar o banco e substituir o texto do editor

#### Scenario: Cancelar a substituição
- **WHEN** o aluno cancela a confirmação
- **THEN** o banco e o texto do editor permanecem como estavam
