## Why

Hoje o simulador obriga o aluno a escolher um dos três exemplos prontos ou importar um modelo `.nkm` com pelo menos uma tabela antes de poder usar o editor de SQL. Em aulas de DDL ou exercícios livres, o aluno precisa começar com um banco PostgreSQL totalmente vazio para escrever seus próprios comandos `CREATE TABLE`, `ALTER TABLE`, `CREATE VIEW` e `INSERT` do zero.

## What Changes

- Nova opção **Começar com um banco vazio** na janela inicial e atalho direto **Novo banco vazio** no menu principal (`☰`), pedindo confirmação caso já exista um trabalho aberto.
- Ao criar um banco do zero, o cabeçalho exibe **Banco vazio**, o editor inicia com um comentário curto orientando o uso de `CREATE TABLE` e o botão de restauração no topo passa a se chamar **Limpar banco** (voltando ao banco sem tabelas nem dados, sem apagar o SQL do editor).
- A aba **Diagrama** permanece ativa nos bancos criados do zero: enquanto não há tabelas nem views, exibe uma orientação amigável; assim que o aluno cria estruturas via SQL, gera e atualiza ao vivo o diagrama lógico a partir do catálogo do PostgreSQL (incluindo tabelas, colunas, tipos, PK, FK, UNIQUE, views e dependências de views).
- No menu principal (`☰`), em um banco criado do zero:
  - **Meu SQL (editor)** continua disponível normalmente.
  - **Baixar modelo (.nkm)**, **Copiar link do modelo** e **Abrir no Neko Model** ficam indisponíveis com explicação enquanto o banco está vazio e passam a funcionar automaticamente usando o modelo lógico gerado das tabelas atuais assim que houver pelo menos uma tabela ou view.
  - **Criação + dados iniciais**, **Só a criação das tabelas** e **Só os dados iniciais** ficam indisponíveis explicando que o banco começou vazio.
- Exemplos prontos e modelos `.nkm` importados mantêm exatamente o comportamento atual (diagrama fixo do modelo importado e botão **Restaurar dados**).

## Capabilities

### New Capabilities
<!-- Nenhuma capability nova isolada: a funcionalidade estende os fluxos existentes de entrada, visualização e persistência. -->

### Modified Capabilities
- `model-import`: permitir criar um banco vazio sem exemplo nem `.nkm` (pela janela inicial ou pelo menu) e exportar/compartilhar o modelo lógico gerado das estruturas criadas em SQL.
- `data-viewer`: exibir na aba Diagrama, para bancos criados do zero, o estado vazio inicial e o diagrama lógico atualizado ao vivo a partir do catálogo do PostgreSQL.
- `workspace-persistence`: persistir sessões iniciadas sem modelo `.nkm`, adaptar a ação de restauração para **Limpar banco** e explicar no menu por que não há arquivos de carga inicial.

## Impact

- **Código:** `src/store/session.ts` e `src/store/workspace.ts` (sessão e workspace com `model: BuiltModel | null` e `dsl: string | null`); `src/engine/core.ts` e `src/engine/types.ts` (dependências de views em `readSchema`); novo conversor de catálogo `SchemaInfo → LogicalAST` em `src/model/`; `src/ui/start-dialog.ts` e `src/app.ts` (entradas, cabeçalho, `Limpar banco`, aba `Diagrama` e motivos no menu).
- **Dados salvos:** `Session.dsl` passa a aceitar `null` para bancos criados do zero; sessões anteriores com `dsl: string` continuam abrindo sem migração.
- **Dependências:** nenhuma nova (reaproveita o pacote `neko-model` v1.13.0 já embarcado em `vendor/neko-model`).
