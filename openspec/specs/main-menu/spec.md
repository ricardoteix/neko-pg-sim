# main-menu Specification

## Purpose
Reunir no menu principal as ações que não fazem parte de cada consulta: trocar de modelo, baixar SQL e conhecer o projeto.
## Requirements
### Requirement: Menu principal
O sistema SHALL ter, à esquerda do cabeçalho, um botão de menu que reúna as ações em seções: Modelo, Baixar SQL e Sobre.

#### Scenario: Abrir e escolher
- **WHEN** o aluno abre o menu e escolhe uma ação
- **THEN** o menu fecha e a ação começa

#### Scenario: Fechar sem escolher
- **WHEN** o menu está aberto e o aluno clica fora dele ou pressiona `Esc`
- **THEN** o menu fecha sem executar nada

#### Scenario: Restaurar sempre à vista
- **WHEN** há um modelo aberto
- **THEN** "Restaurar dados" aparece no cabeçalho, sem abrir o menu

#### Scenario: Tela pequena
- **WHEN** o menu é aberto em um celular
- **THEN** todas as ações podem ser alcançadas, sem rolagem horizontal da página

### Requirement: Menu acessível por teclado
O menu SHALL funcionar sem mouse, SHALL informar a leitores de tela se está aberto e MUST devolver o foco ao botão quando for fechado com `Esc`.

#### Scenario: Navegar pelas setas
- **WHEN** o menu está aberto e o aluno usa as setas, `Home` ou `End`
- **THEN** o foco percorre as ações do menu, inclusive as indisponíveis

#### Scenario: Fechar com Esc
- **WHEN** o aluno pressiona `Esc` com o menu aberto
- **THEN** o menu fecha e o foco volta ao botão do menu

### Requirement: Ações indisponíveis explicam o motivo
Uma ação que não possa ser usada no momento SHALL aparecer desativada, com o motivo por escrito.

#### Scenario: Modelo sem dados iniciais
- **WHEN** o modelo foi aberto com tabelas vazias
- **THEN** "Só os dados iniciais" aparece desativada e informa que o modelo começou sem dados

#### Scenario: Durante uma execução
- **WHEN** uma consulta está em andamento
- **THEN** "Abrir exemplo ou modelo" aparece desativada até ela terminar

### Requirement: Apresentar o projeto
O sistema SHALL ter uma janela "Sobre" com a versão, o propósito, a versão do PostgreSQL, a garantia de que os dados ficam no navegador, a licença, o repositório, o Neko Model e as licenças de terceiros.

#### Scenario: Ver a versão e a licença
- **WHEN** o aluno escolhe "Sobre o Neko PG Sim"
- **THEN** a janela mostra a versão publicada e informa que o uso comercial não é permitido, com o link da licença

#### Scenario: Links externos
- **WHEN** o aluno abre o repositório ou o Neko Model pela janela
- **THEN** a página abre em outra aba e o trabalho continua aberto

