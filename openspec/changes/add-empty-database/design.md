## Context

No simulador atual, todo `Workspace` nasce de `buildModel(source.dsl)` e exige um `BuiltModel` não nulo com pelo menos uma tabela. Já o motor PGlite (`src/engine/core.ts`) e a barra lateral (`src/ui/schema-panel.ts`) inspecionam `pg_catalog` dinamicamente após cada execução e lidam naturalmente com um banco sem tabelas.

Para aulas em que o aluno escreve `CREATE TABLE` do zero, precisamos permitir iniciar um banco PostgreSQL limpo (sem `.nkm` nem exemplo), mantendo a persistência no navegador, ajustando ações que dependiam de um modelo inicial e aproveitando o pacote `neko-model` v1.13.0 já embarcado para desenhar na aba **Diagrama** as tabelas e views que o aluno for criando em SQL.

## Goals / Non-Goals

**Goals:**
- Permitir começar um banco vazio com um clique na janela inicial ou direto pelo menu principal (`☰`).
- Deixar claro o efeito de zerar um banco criado do zero (**Limpar banco** em vez de **Restaurar dados**).
- Manter a aba **Diagrama** ativa em bancos criados do zero, desenhando ao vivo o diagrama lógico a partir do esquema atual do PostgreSQL (`SchemaInfo`) e habilitando exportar `.nkm`, copiar link e abrir no Neko Model assim que houver tabelas ou views.
- Preservar intacto o comportamento atual dos exemplos prontos e dos modelos `.nkm` importados.

**Non-Goals:**
- Gerar arquivos `pg_dump` de dados inseridos pelo aluno nos itens de carga inicial do menu (o SQL escrito pelo aluno já é baixado em **Meu SQL (editor)**).
- Atualizar ao vivo o diagrama de exemplos ou modelos `.nkm` importados (cujo contrato continua sendo exibir o modelo original importado).
- Pedir nome personalizado antes de criar o banco vazio (começa direto como **Banco vazio**, reduzindo atrito).

## Decisions

### 1. Representar banco vazio com `dsl: null` e `model: null`
`Source` passa a aceitar `{ kind: "empty" }` (ou `{ dsl: null, example: null }`), `Session.dsl` passa a ser `string | null` e `Workspace.model` passa a ser `BuiltModel | null`.
- Na criação do banco vazio, `Workspace.create` abre um novo banco PGlite sem executar nenhum DDL, gravando `Session` com `dsl: null`, `initialSql: ""`, `ddl: ""` e `exampleId: null`.
- `loadSession()` aceita `session.dsl === null || typeof session.dsl === "string"`, mantendo compatibilidade total com sessões já salvas.
- **Alternativa considerada:** usar um `.nkm` fictício vazio (`"modeloLogico\n"`). Descartada porque `buildModel` legitimamente rejeita modelos `.nkm` vazios enviados pelo aluno, e diferenciar `model === null` deixa explícito em tipos onde há modelo importado vs. banco criado do zero.

### 2. Entradas na `StartDialog` e no `Menu`
- Na `StartDialog`, adicionamos uma seção **Do zero** com um botão em destaque (**Começar com um banco vazio** — *"Crie suas próprias tabelas com CREATE TABLE."*), seguindo o mesmo padrão visual e semântico dos cards de exemplo.
- No menu principal (`☰`), na seção **Modelo**, incluímos **Novo banco vazio** logo abaixo de **Abrir exemplo ou modelo** para trocar rapidamente sem precisar abrir a janela de exemplos.
- Se já houver um trabalho aberto (seja exemplo, modelo ou outro banco vazio), substituir por um novo banco vazio ou por um modelo pede confirmação (`confirmDialog`), protegendo o SQL do editor e os dados atuais.

### 3. Cabeçalho, editor inicial e botão **Limpar banco**
- Quando `model === null`:
  - O título no cabeçalho e na aba do navegador é **Banco vazio**.
  - O editor inicia com `-- Banco vazio. Crie suas tabelas com CREATE TABLE e clique em Executar.\n`.
  - O botão do cabeçalho muda o rótulo para **Limpar banco** e sua confirmação explica: *"Todas as tabelas, views e dados criados serão apagados. O texto do editor não muda."* Internamente, `workspace.reset()` já recria um banco novo e executa `initialSql` (`""`), voltando instantaneamente ao banco vazio.
  - Se o banco salvo no IndexedDB se perder (`LostDatabaseError`), o diálogo pergunta se o aluno deseja recriar o banco vazio mantendo o SQL no editor.

### 4. Conversão `SchemaInfo → LogicalAST` para o diagrama ao vivo
Criamos `src/model/from-schema.ts` para construir um `LogicalAST` válido a partir de `SchemaInfo`:
- **Tabelas (`kind === "table"`):** viram `LogicalTable`, mapeando tipos do Postgres para nomes curtos legíveis (`serial`/`bigserial` quando `isSerial`, `varchar(n)`, `decimal`, `timestamp`, etc.), `isPk`, `isFk`, `isNotNull` e `isUnique` (colunas com restrição `UNIQUE` individual não primária).
- **Relacionamentos (`foreignKeys`):** cada chave estrangeira gera uma `LogicalRelation` da tabela referenciada (`from`) para a tabela filha (`to`):
  - `fromCard`: `"1"` se todas as colunas da FK forem `NOT NULL`, senão `"0..1"`.
  - `toCard`: `"0..1"` se as colunas da FK formarem exatamente uma chave `PK` ou `UNIQUE` na tabela filha (relação 1:1), senão `"0..N"`.
  - `identifying`: `true` se todas as colunas da FK fizerem parte da `PK` da tabela filha.
- **Views (`kind === "view" | "materialized"`):** viram `LogicalView` (`materialized: kind === "materialized"`). Estendemos `SCHEMA_SQL` em `src/engine/core.ts` com uma subconsulta leve em `pg_rewrite` + `pg_depend` para capturar as tabelas/views do esquema `public` das quais cada view depende (`dependsOn: string[]`), gerando `LogicalViewDependency` (`Origem ..> View`) no diagrama.
- **Atualização:** em `App.run()`, quando `workspace.model === null`, chamamos `this.showDiagram()` após atualizar o esquema para refletir `CREATE`/`ALTER`/`DROP` imediatamente. Enquanto `schema.tables.length === 0`, a aba **Diagrama** exibe uma mensagem orientando a criar uma tabela com `CREATE TABLE`.

### 5. Ações do menu `☰` em um banco criado do zero
- Quando `model === null`:
  - Se o banco tem pelo menos uma tabela ou view (`schema.tables.length > 0`), serializamos o `LogicalAST` atual com `stringifyLogicalAST(ast)` (`titulo "Banco vazio"`). Isso habilita **Baixar modelo (.nkm)** (`banco-vazio.nkm`), **Copiar link do modelo** e **Abrir no Neko Model** (tanto no menu quanto na barra da aba **Diagrama**).
  - Se o banco ainda não tem tabelas nem views (ou está sem conexão aberta), essas três ações ficam `aria-disabled="true"` com o motivo `"Crie pelo menos uma tabela primeiro."`.
  - Os três downloads de carga inicial (**Criação + dados iniciais**, **Só a criação das tabelas**, **Só os dados iniciais**) ficam `aria-disabled="true"` com o motivo `"Este banco começou vazio."`, mantendo **Meu SQL (editor)** como o download natural do script escrito pelo aluno.

## Risks / Trade-offs

- **[FK composta ou recursos avançados de DDL do Postgres não existentes na DSL lógica]** → `from-schema.ts` mapeia todas as tabelas/colunas/views fielmente e preenche `fromColumn`/`toColumn` na primeira coluna da FK para renderização limpa no Neko Model; qualquer falha inesperada de renderização cai no fallback seguro já existente em `showDiagram()`.
- **[Aluno abre link copiado de um banco criado do zero]** → Como o link leva a DSL `.nkm` gerada das tabelas do momento da cópia, quem abrir o link receberá essas tabelas prontas para praticar (com o aviso já existente de que o link leva só o modelo, sem o SQL do editor nem os dados digitados).
- **[Trocar de banco vazio para outro banco vazio por engano]** → A mesma confirmação de substituição protege o banco e o editor atuais quando já há um workspace aberto.
