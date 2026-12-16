## 1. Sessão e banco vazio

- [x] 1.1 Permitir `dsl: string | null` em `Session` e `loadSession()`, mantendo compatibilidade com trabalhos já salvos
- [x] 1.2 Aceitar criação e restauração de `Workspace` sem modelo (`model: BuiltModel | null`), abrindo o PGlite sem executar DDL inicial

## 2. Diagrama lógico a partir do catálogo do PostgreSQL

- [x] 2.1 Incluir em `readSchema()` (`src/engine/core.ts` e `src/engine/types.ts`) as tabelas e views do esquema `public` das quais cada view depende (`dependsOn`)
- [x] 2.2 Criar `src/model/from-schema.ts` para converter `SchemaInfo` em `LogicalAST` e DSL `.nkm` (tabelas, tipos curtos, `PK`, `FK`, `UNIQUE`, cardinalidades, views e dependências)
- [x] 2.3 Testar `from-schema.ts` e `readSchema()` em um PostgreSQL real (PGlite) com tabelas, chaves estrangeiras, `SERIAL`, nomes com maiúsculas/acentos e views

## 3. Interface: janela inicial, menu, cabeçalho e aba Diagrama

- [x] 3.1 Adicionar a opção "Começar com um banco vazio" na `StartDialog` (`src/ui/start-dialog.ts`) e "Novo banco vazio" no menu principal (`src/app.ts`), com confirmação ao substituir um trabalho aberto
- [x] 3.2 Ajustar título ("Banco vazio"), texto inicial do editor, botão "Limpar banco" e recuperação de banco perdido quando `model === null`
- [x] 3.3 Atualizar `showDiagram()` e o menu principal para bancos do zero: orientação quando ainda não há tabelas, diagrama ao vivo e exportação `.nkm`/link/Neko Model quando houver tabelas ou views, e motivos claros nos itens indisponíveis

## 4. Verificação e documentação

- [x] 4.1 Criar teste de ponta a ponta cobrindo criar banco do zero, `CREATE TABLE` + `CREATE VIEW`, diagrama ao vivo, download `.nkm`, persistência ao recarregar, "Limpar banco", troca pelo menu e acessibilidade
- [x] 4.2 Atualizar o `README.md` mencionando a criação de banco vazio do zero
- [x] 4.3 Executar `npm run typecheck`, `npm test`, `npm run test:e2e` e `npm run build`
