## Context

Hoje o simulador mantém um único `EditorView` do CodeMirror (`src/ui/editor.ts`), persiste seu texto em uma chave única `neko-pg-sim:editor` no `localStorage` (`src/store/session.ts`) e possui um único painel `Resultado` (`src/app.ts`). Ao trabalhar em um banco criado do zero ou resolver uma sequência de exercícios de aula, o aluno precisa misturar `CREATE TABLE`, `INSERT` e vários `SELECT` no mesmo texto ou sobrescrever consultas anteriores.

## Goals / Non-Goals

**Goals:**
- Permitir manter até **12 abas de scripts `.sql`** abertas ao mesmo tempo sobre o mesmo banco PostgreSQL, com limite total de **256 KB** somando o conteúdo de todas as abas.
- Oferecer criação (`+`), abertura de um ou mais arquivos `.sql` locais, renomeação acessível (duplo clique, `F2` ou botão de renomear na aba ativa, garantindo `.sql`) e fechamento (`×`, com confirmação quando houver conteúdo).
- Preservar por aba tanto o `EditorState` do CodeMirror (histórico individual de `Ctrl+Z`, cursor, seleção e grifo de erro) quanto o conteúdo exibido na aba **Resultado** (tabela, gráfico, erro ou passo a passo).
- Baixar pelo menu `☰` o script da aba ativa com o nome dela (`Meu SQL (<nome>.sql)`) ou todos os scripts abertos reunidos em um único `.sql` (`Todos os scripts (.sql)`).
- Migrar automaticamente o texto salvo em `neko-pg-sim:editor` de versões anteriores para `script-1.sql`.

**Non-Goals:**
- Múltiplas conexões simultâneas ao banco: todas as abas executam na mesma instância PGlite e compartilham transações abertas (`BEGIN` / `COMMIT` / `ROLLBACK`).
- Persistir no `localStorage` os resultados/gráficos renderizados das abas (apenas os scripts, seus nomes e a aba ativa são persistidos entre recarregamentos; os resultados por aba vivem em memória durante a sessão aberta).
- Gerar arquivos `.zip` (a exportação conjunta usa um único arquivo `.sql` legível em UTF-8 com cabeçalhos por script).

## Decisions

### 1. Um único `EditorView` com um `EditorState` por aba (`src/ui/editor.ts`)
- Mantemos uma única instância de `EditorView` no DOM (`aria-label="Editor de SQL"`) e guardamos em um `Map<string, TabEditorEntry>` o `EditorState` de cada script aberto.
- Ao trocar de aba, salvamos `this.view.state` da aba anterior e chamamos `this.view.setState(nextEntry.state)`. Isso preserva nativamente o histórico de `undo`/`redo`, a seleção e a decoração de erro de cada aba sem multiplicar árvores DOM do CodeMirror.
- Como o autocomplete depende do `SchemaInfo` atual do banco (que pode mudar quando outra aba executa `CREATE TABLE`), cada entrada registra a última referência de `SchemaInfo` aplicada ao seu `Compartment` de linguagem; ao ativar uma aba desatualizada, reconfiguramos o `Compartment` com o esquema vigente sem afetar o histórico de edição.

### 2. Resultado lembrado por aba via container DOM dedicado (`src/app.ts`)
- O elemento `this.results` (`#panel-result`, `role="tabpanel"`) continua fixo na estrutura de `Tabs` inferior.
- `App` mantém `resultViews = new Map<string, HTMLElement>()`, associando cada `script.id` ao seu próprio elemento `<div class="script-result">`.
- `Executar` e `Passo a passo` escrevem no container da aba que iniciou a ação; alternar entre abas de script apenas faz `this.results.replaceChildren(this.resultViewOf(activeId))`, preservando gráficos interativos, seletores e etapas `<details>` abertas em cada aba.
- `Restaurar dados` / `Limpar banco` mantém todas as abas de script intactas, limpa `resultViews` das abas inativas e mostra a mensagem de confirmação na aba ativa. `Trocar modelo` / `Novo banco vazio` reinicia as abas para um único `script-1.sql` com o SQL inicial do novo trabalho.

### 3. Barra de abas acessível sem botões aninhados (`src/ui/script-tabs.ts`)
- Para evitar botões aninhados inválidos em HTML/ARIA (`nested-interactive` no `axe-core`) e violações de `aria-required-children` em `tablist`, a barra de scripts é uma região `<div class="script-bar" role="region" aria-label="Scripts SQL">` onde cada aba é um grupo `.script-tab` contendo:
  - O botão principal do script (`aria-pressed="true" | "false"`), que seleciona a aba ao clicar, navega entre scripts com `ArrowLeft`/`ArrowRight` e inicia a renomeação com duplo clique ou `F2`.
  - Na aba ativa, um botão discreto `✎` (`aria-label="Renomear <nome>"`) para dispositivos de toque e descoberta fácil, trocando temporariamente o rótulo por um `<input type="text">` inline (`Enter` ou `blur` confirma, `Escape` cancela).
  - Quando houver mais de 1 aba aberta, o botão `×` (`aria-label="Fechar <nome>"`).
- Ao lado das abas ficam os botões `+ Novo` e `Abrir .sql` (acionando um `<input type="file" accept=".sql,.txt,text/plain" multiple hidden>`).
- Nomes de scripts são normalizados para sempre terminar em `.sql` (ex.: `01-criacao` → `01-criacao.sql`), sem barras ou caracteres de controle, evitando nomes duplicados entre abas abertas (acrescentando `-2`, `-3` quando necessário).

### 4. Armazenamento, limites e migração (`src/store/session.ts` e `src/store/export.ts`)
- Limites constantes compartilhados: `MAX_SCRIPTS = 12` e `MAX_SCRIPTS_BYTES = 256 * 1024` (256 KB em UTF-8 somando `items.map(i => i.text)`).
- Formato salvo em `neko-pg-sim:scripts`:
  ```ts
  interface SavedScripts {
    activeId: string;
    items: { id: string; name: string; text: string }[];
  }
  ```
- `loadScripts()`: lê `neko-pg-sim:scripts`; se não existir ou for inválido, verifica a chave legada `neko-pg-sim:editor` e, se houver texto, devolve `[{ id: "s1", name: "script-1.sql", text }]` como aba ativa. Ao salvar em `saveScripts()`, remove a chave legada `neko-pg-sim:editor` para não duplicar espaço no `localStorage`.
- `combineScriptsFile(scripts)` (`src/store/export.ts`): monta o arquivo único para **Todos os scripts (.sql)** separando cada aba com `-- ========================================\n-- Script: <nome>\n-- ========================================` e garantindo quebra de linha entre scripts. Nome do arquivo baixado: `<modelo>-scripts.sql` (ex.: `next-agenda-scripts.sql` ou `banco-vazio-scripts.sql`).

## Risks / Trade-offs

- **[Aluno troca de aba enquanto uma consulta demorada está rodando]** → Enquanto `this.busy` é `true`, os resultados vão para o `scriptId` que disparou a execução e os controles destrutivos (fechar/importar/executar outra) ficam bloqueados até terminar ou clicar em **Interromper**.
- **[Arquivo `.sql` grande importado do computador]** → Antes de abrir, conferimos a quantidade de abas disponíveis (até 12) e se o total em UTF-8 permanece dentro de 256 KB, exibindo aviso amigável se ultrapassar.
- **[Espaço do `localStorage` esgotado ao digitar muito SQL]** → `saveScripts` devolve `boolean`; se falhar por cota do navegador, reutilizamos o aviso de falta de espaço sem travar a edição em memória.
