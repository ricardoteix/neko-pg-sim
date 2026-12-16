## MODIFIED Requirements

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
