# model-import Specification

## Purpose
Criar o banco a partir dos exemplos da aula ou de um modelo do Neko Model, sem perder o trabalho atual.

## Requirements
### Requirement: Abrir exemplos prontos
O sistema SHALL oferecer os exemplos Agenda, Marketplace e Logística, em ordem de dificuldade, com minimundo e perguntas de prática.

#### Scenario: Abrir a Agenda
- **WHEN** o aluno escolhe o exemplo "NExT Agenda"
- **THEN** o sistema cria as tabelas e views do modelo, insere os dados do exemplo e mostra o minimundo e as perguntas

#### Scenario: Exemplo aberto por link ou arquivo
- **WHEN** o aluno abre por link, arquivo ou texto o modelo de um dos exemplos
- **THEN** o sistema mostra também o minimundo, as perguntas e os dados do exemplo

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
O sistema MUST pedir confirmação antes de substituir um trabalho existente por outro modelo.

#### Scenario: Link com trabalho existente
- **WHEN** o aluno abre um link e já tem um trabalho salvo
- **THEN** o sistema só substitui o banco depois da confirmação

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

