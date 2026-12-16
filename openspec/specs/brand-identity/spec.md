# brand-identity Specification

## Purpose
Mostrar a identidade do Neko PG Sim (logo, favicon e janela Sobre), parente da do Neko Model.
## Requirements
### Requirement: Mostrar a logo no cabeçalho
O sistema SHALL mostrar, no cabeçalho, o rosto do gato da logo do Neko PG Sim sobre o disco vermelho, ao lado do nome do app, de forma decorativa (sem texto alternativo repetido).

#### Scenario: Logo no cabeçalho
- **WHEN** o aluno abre um trabalho
- **THEN** o cabeçalho mostra o rosto do gato ao lado de "Neko PG Sim", nítido em telas comuns e de alta densidade

### Requirement: Ícone na aba do navegador
O sistema SHALL ter um favicon com o rosto do gato em 16, 32 e 48 px e um ícone de 180 px com fundo opaco para atalhos em celulares.

#### Scenario: Favicon e ícone de atalho
- **WHEN** a página é carregada
- **THEN** o navegador encontra `favicon.ico` e `apple-touch-icon.png`, e ambos são servidos com sucesso

### Requirement: Logo na tela inicial
A tela inicial SHALL mostrar o círculo da logo ao lado do título e do texto de abertura, sem aumentar a altura do topo, e SHALL ocultá-lo em telas estreitas.

#### Scenario: Tela larga
- **WHEN** a tela inicial é aberta em uma tela larga
- **THEN** o círculo da logo aparece à esquerda de "Pratique SQL no navegador"

#### Scenario: Tela estreita
- **WHEN** a tela inicial é aberta em um celular
- **THEN** o círculo fica oculto e o título ocupa a largura

### Requirement: Janela Sobre no estilo do Neko Model
A janela "Sobre o Neko PG Sim" SHALL apresentar, nesta ordem: cabeçalho com o rosto do gato, título, subtítulo e botão `×`; o círculo da logo; uma pílula com a versão do app e a do PostgreSQL; a descrição; um cartão "Destaques"; o aviso de que os dados ficam no navegador; o rodapé com os links do repositório, do Neko Model e das licenças de terceiros e o selo da licença com a explicação de que o uso comercial não é permitido; e o botão "Fechar".

#### Scenario: Conteúdo do Sobre
- **WHEN** o aluno escolhe "Sobre o Neko PG Sim" no menu
- **THEN** a janela mostra "Versão X · PostgreSQL Y", o cartão "Destaques", o aviso de privacidade, os links e o texto de que o uso comercial não é permitido

#### Scenario: Fechar pelo ×, pelo botão ou pelo Esc
- **WHEN** o aluno clica em `×`, em "Fechar" ou pressiona `Esc`
- **THEN** a janela fecha e o foco volta ao botão do menu

#### Scenario: Acessível
- **WHEN** a janela Sobre está aberta
- **THEN** a verificação automática de acessibilidade não encontra problemas

