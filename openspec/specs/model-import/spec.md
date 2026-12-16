# model-import Specification

## Purpose
Criar o banco a partir dos exemplos da aula ou de um modelo do Neko Model, sem perder o trabalho atual.
## Requirements
### Requirement: Abrir exemplos prontos
O sistema SHALL oferecer os exemplos Agenda, Marketplace e Logística, em ordem de dificuldade, com minimundo e perguntas de prática.

#### Scenario: Abrir a Agenda
- **WHEN** o aluno escolhe o exemplo "Neko Agenda"
- **THEN** o sistema cria as tabelas e views do modelo, insere os dados do exemplo e mostra o minimundo e as perguntas

#### Scenario: Exemplo aberto por link ou arquivo
- **WHEN** o aluno abre por link, arquivo ou texto o modelo de um dos exemplos
- **THEN** o sistema mostra também o minimundo, as perguntas e os dados do exemplo

#### Scenario: Modelo de exemplo com o nome antigo
- **WHEN** o aluno abre por link, arquivo ou texto o modelo de um exemplo com o título antigo "NExT …"
- **THEN** o sistema o reconhece como o exemplo correspondente e mostra o minimundo, as perguntas e os dados

#### Scenario: Janela menor
- **WHEN** a janela tem a largura de um notebook com zoom
- **THEN** as perguntas continuam visíveis ao lado do editor

### Requirement: Importar modelo do Neko Model
O sistema SHALL aceitar a DSL do Neko Model por arquivo `.nkm` ou texto colado, com no máximo 256 KB.

#### Scenario: Modelo lógico válido
- **WHEN** o aluno importa um arquivo `.nkm` lógico válido
- **THEN** o sistema cria no banco todas as tabelas, chaves e views do modelo

#### Scenario: Modelo conceitual
- **WHEN** o aluno importa um modelo `chenER`
- **THEN** o sistema o converte para lógico, informa a conversão e cria as tabelas

#### Scenario: Erro de sintaxe
- **WHEN** a DSL tem um erro de sintaxe
- **THEN** o sistema mostra a linha do erro e mantém o banco atual inalterado

#### Scenario: Arquivo grande demais
- **WHEN** a entrada passa de 256 KB
- **THEN** o sistema a recusa e informa o limite

#### Scenario: Modelo sem tabelas
- **WHEN** o modelo não tem nenhuma tabela
- **THEN** o sistema informa que não há o que criar e mantém o banco atual

### Requirement: Manter os nomes do modelo
O sistema SHALL criar tabelas, views e colunas com o nome exatamente igual ao do modelo, incluindo maiúsculas e acentos, e SHALL mostrar na interface o nome real guardado no banco.

#### Scenario: Nome com maiúscula
- **WHEN** o modelo tem a tabela `Colaborador`
- **THEN** a lista mostra `Colaborador` e `SELECT * FROM "Colaborador"` funciona

#### Scenario: Faltam as aspas
- **WHEN** o aluno executa `SELECT * FROM Colaborador`
- **THEN** o sistema explica que o nome precisa de aspas duplas e mostra como escrevê-lo

### Requirement: Abrir modelo por link
O sistema SHALL abrir a DSL recebida em `#/open?in=<valor>`, codificada em Base64 ou Base64URL de UTF-8, com ou sem preenchimento `=`.

#### Scenario: Link válido sem trabalho anterior
- **WHEN** o aluno abre um link válido e não há trabalho salvo
- **THEN** o sistema importa o modelo do link

#### Scenario: Link inválido
- **WHEN** o valor de `in` não pode ser decodificado
- **THEN** o sistema explica que o link está incompleto ou danificado e mantém o trabalho atual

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

### Requirement: Usar sempre PostgreSQL
O sistema SHALL gerar o DDL em PostgreSQL, independentemente do dialeto declarado no modelo.

#### Scenario: Modelo declarado como MySQL
- **WHEN** o modelo declara `dialeto mysql`
- **THEN** o sistema cria o banco em PostgreSQL e avisa que a sintaxe do simulador é a do PostgreSQL

### Requirement: Explicar falhas na criação das tabelas
O sistema SHALL preservar o banco atual quando o modelo não puder ser criado e SHALL apontar a causa provável.

#### Scenario: Referência cíclica
- **WHEN** as FKs de duas ou mais tabelas formam um ciclo
- **THEN** o sistema informa quais tabelas formam o ciclo e mantém o banco atual

#### Scenario: Tipo desconhecido
- **WHEN** uma coluna usa um tipo que o PostgreSQL não reconhece
- **THEN** o sistema informa o tipo recusado e mantém o banco atual

#### Scenario: FK sem destino
- **WHEN** uma coluna marcada como `fk` não gera nenhuma referência
- **THEN** o sistema cria as tabelas e avisa qual coluna ficou sem referência

### Requirement: Baixar o modelo aberto
O sistema SHALL permitir baixar o modelo aberto como arquivo `.nkm`, com o mesmo texto que foi importado.

#### Scenario: Baixar e abrir de novo
- **WHEN** o aluno baixa o `.nkm` e o importa de novo
- **THEN** o sistema cria as mesmas tabelas

### Requirement: Compartilhar o modelo por link
O sistema SHALL copiar um link que abre o modelo no simulador e SHALL informar que ele não leva o SQL nem as mudanças nos dados. O modelo MUST ficar depois do `#`, parte do endereço que não é enviada ao servidor.

#### Scenario: Link do exemplo
- **WHEN** o professor copia o link do Marketplace e um aluno o abre
- **THEN** o simulador do aluno abre o Marketplace com os dados da aula e as perguntas

#### Scenario: Link longo
- **WHEN** o link passa de 2.000 caracteres
- **THEN** o sistema copia o link e avisa que alguns aplicativos podem cortá-lo, sugerindo enviar o arquivo `.nkm`

#### Scenario: Cópia bloqueada
- **WHEN** o navegador não permite copiar
- **THEN** o sistema mostra o link selecionado para ser copiado à mão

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

