## MODIFIED Requirements

### Requirement: Ver o diagrama
Quando o trabalho vier de um exemplo ou modelo `.nkm`, o sistema SHALL mostrar o diagrama lógico do modelo importado, SHALL informar que ele não acompanha mudanças feitas por SQL e SHALL oferecer um link que abre o mesmo modelo no Neko Model, em outra aba. Quando o banco tiver sido criado do zero, o sistema SHALL manter a aba Diagrama disponível, informando enquanto não houver tabelas e desenhando o diagrama lógico atualizado das tabelas, chaves e views atuais do banco após cada execução, com link para abri-lo no Neko Model.

#### Scenario: Abrir o diagrama
- **WHEN** o aluno abre o diagrama do exemplo Marketplace
- **THEN** o sistema mostra as tabelas e os relacionamentos do modelo

#### Scenario: Continuar no Neko Model
- **WHEN** o aluno escolhe abrir o modelo no Neko Model
- **THEN** o Neko Model abre em outra aba com o mesmo modelo
- **AND** o trabalho no simulador continua aberto

#### Scenario: Diagrama de banco do zero ainda sem tabelas
- **WHEN** o aluno cria um banco do zero e abre a aba Diagrama antes de criar qualquer tabela
- **THEN** o sistema informa que o banco ainda não tem tabelas e orienta a usar `CREATE TABLE`

#### Scenario: Diagrama atualizado ao criar tabelas via SQL
- **WHEN** o aluno cria tabelas relacionadas com `CREATE TABLE` em um banco do zero e abre a aba Diagrama
- **THEN** o sistema desenha o diagrama lógico com as tabelas, chaves e ligações atuais do banco e oferece o link para abri-lo no Neko Model
