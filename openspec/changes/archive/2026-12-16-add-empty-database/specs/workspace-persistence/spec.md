## MODIFIED Requirements

### Requirement: Manter o trabalho no navegador
O sistema SHALL manter o banco, o modelo (quando houver) e o texto do editor entre visitas no mesmo navegador, inclusive para bancos criados do zero.

#### Scenario: Fechar e voltar
- **WHEN** o aluno insere uma pessoa, fecha a página e volta depois
- **THEN** a pessoa inserida e o texto do editor continuam lá

#### Scenario: Fechar e voltar em um banco criado do zero
- **WHEN** o aluno cria uma tabela em um banco do zero, fecha a página e volta depois
- **THEN** a tabela criada, seus dados e o texto do editor continuam lá

#### Scenario: Banco salvo não abre
- **WHEN** o banco salvo não pode ser aberto
- **THEN** o sistema mantém o modelo (quando houver) e o texto do editor e oferece recriar o banco em seu estado inicial

### Requirement: Restaurar os dados iniciais
O sistema SHALL permitir voltar ao estado inicial do banco, após confirmação, sem apagar o texto do editor. Em trabalhos com modelo importado, a ação SHALL chamar-se "Restaurar dados" e recriar as tabelas e os dados iniciais; em bancos criados do zero, a ação SHALL chamar-se "Limpar banco" e apagar todas as tabelas, views e dados criados.

#### Scenario: Recuperar de um erro
- **WHEN** o aluno apaga uma tabela por engano em um exemplo e confirma "Restaurar dados"
- **THEN** o banco volta ao estado logo após a importação e o texto do editor permanece

#### Scenario: Limpar um banco criado do zero
- **WHEN** o aluno cria tabelas em um banco do zero e confirma "Limpar banco"
- **THEN** todas as tabelas, views e dados são removidos, o banco volta a ficar vazio e o texto do editor permanece

## ADDED Requirements

### Requirement: Explicar ausência de carga inicial em banco do zero
Em um banco criado do zero, as ações do menu para baixar a criação e os dados iniciais SHALL aparecer desativadas informando que o banco começou vazio, enquanto o download do SQL do editor permanece disponível.

#### Scenario: Abrir menu em banco do zero
- **WHEN** o aluno abre o menu principal em um banco criado do zero
- **THEN** "Criação + dados iniciais", "Só a criação das tabelas" e "Só os dados iniciais" aparecem desativadas informando que o banco começou vazio
