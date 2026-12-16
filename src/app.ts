import { loadAssets } from "./engine/assets";
import { InterruptedError } from "./engine/client";
import { MAX_ROWS } from "./engine/limits";
import type { RunOutcome, TableInfo, TxStatus } from "./engine/types";
import { explainError } from "./errors/translate";
import { buildModel, renderDiagram } from "./model/build";
import { EXAMPLES } from "./model/examples";
import { schemaToDsl, schemaToLogicalAst } from "./model/from-schema";
import { nekoModelLink, readModelLink, simulatorLink } from "./model/link";
import { stringifyLogicalAST } from "./model/neko";
import { findWholeTableWrites, hasCommit, splitStatements } from "./sql/tokenizer";
import { buildSelectExecutionSteps, type SelectStepsOutcome } from "./sql/select-steps";
import {
  canPersist,
  deleteOrphans,
  loadScripts,
  loadSession,
  lockTab,
  MAX_SCRIPTS,
  MAX_SCRIPTS_BYTES,
  nextScriptName,
  normalizeScriptName,
  saveScripts,
  saveSession,
  scriptsByteLength,
  type ScriptItem,
  cleanDbTitle,
  EMPTY_DB_TITLE,
  MAX_DB_TITLE
} from "./store/session";
import { combineScriptsFile, fileName, hasRows, initialSqlFile, splitInitialSql, type InitialSql } from "./store/export";
import { LostDatabaseError, Workspace, type Source } from "./store/workspace";
import { showAbout, showLink } from "./ui/about";
import { renderBrief } from "./ui/brief-panel";
import { confirmDialog, h, plural, textDialog } from "./ui/dom";
import { Editor, type RunScope } from "./ui/editor";
import { dataGrid } from "./ui/grid";
import { Menu, type MenuSection } from "./ui/menu";
import { message, renderOutcome } from "./ui/results";
import { renderSelectSteps } from "./ui/select-steps-view";
import { SchemaPanel } from "./ui/schema-panel";
import { ScriptTabs } from "./ui/script-tabs";
import { StartDialog } from "./ui/start-dialog";
import { Tabs } from "./ui/tabs";

/** Acima disto, alguns aplicativos de mensagem cortam o link. */
const LONG_LINK = 2000;

const sameText = (a: string, b: string) => a.replace(/\r/g, "").trim() === b.replace(/\r/g, "").trim();

export class App {
  private workspace: Workspace | null = null;
  private persist = false;
  private busy = false;
  private tx: TxStatus = "I";
  private dataTable: string | null = null;

  private title = h("span", { class: "model-title" });
  private storageNotice = h("div", { class: "notice", role: "status", hidden: true });
  private notices = h("div", { class: "notices", role: "status" });
  private schemaRoot = h("aside", { class: "schema", "aria-label": "Tabelas do banco" });
  private brief = h("aside", { class: "brief", "aria-label": "Enunciado" });
  private results = h("div", { class: "panel" });
  private data = h("div", { class: "panel" });
  private diagram = h("div", { class: "panel" });
  private txBar = h("div", { class: "tx-bar", role: "status", hidden: true });
  private progress = h("progress", { max: 1, value: 0 });
  private loadingText = h("p", {}, "");
  private loading = h("div", { class: "loading", role: "status", hidden: true }, this.loadingText, this.progress);
  private editorHost = h("div", { class: "editor" });

  private menu = new Menu(() => this.menuSections());
  private resetButton = this.button("Restaurar dados", () => void this.reset());
  private runButton = this.button("Executar", () => void this.run(), "primary");
  private stepButton = this.button("Passo a passo", () => void this.explainSelect());
  private stopButton = this.button("Interromper", () => this.workspace?.engine?.terminate("user"), "danger");

  private start = new StartDialog((source) => void this.import(source));
  private schemaPanel = new SchemaPanel(this.schemaRoot, (table) => void this.showData(table));
  private scriptTabs = new ScriptTabs({
    onSelect: (id) => this.selectScript(id),
    onAdd: () => this.addScript(),
    onRename: (id, name) => this.renameScript(id, name),
    onClose: (id) => void this.closeScript(id),
    onOpenFiles: (files) => void this.openSqlFiles(files)
  });
  private tabs = new Tabs([
    { id: "result", label: "Resultado", panel: this.results },
    { id: "data", label: "Dados da tabela", panel: this.data, onShow: () => void this.refreshData() },
    { id: "diagram", label: "Diagrama", panel: this.diagram }
  ]);
  private editor: Editor;
  private scripts: ScriptItem[] = [{ id: "s1", name: "script-1.sql", text: "" }];
  private activeScriptId = "s1";
  private nextScriptNum = 2;
  private resultViews = new Map<string, HTMLElement>();
  private saveTimer = 0;

  constructor(root: HTMLElement) {
    this.stopButton.hidden = true;
    root.append(
      h(
        "header",
        {},
        this.menu.root,
        h("img", { src: "./logo-face.png", alt: "", width: 40, height: 40, class: "brand-logo" }),
        h("h1", { class: "brand" }, "Neko PG Sim"),
        this.title,
        h("div", { class: "actions" }, this.resetButton)
      ),
      h("div", {}, this.storageNotice, this.notices),
      h(
        "main",
        {},
        this.schemaRoot,
        h(
          "section",
          { class: "work", "aria-label": "Editor e resultados" },
          this.scriptTabs.root,
          this.editorHost,
          h(
            "div",
            { class: "run-bar" },
            this.runButton,
            this.stepButton,
            this.stopButton,
            h("span", { class: "muted" }, "Ctrl+Enter: comando onde está o cursor · Ctrl+Shift+Enter: script todo · Com um trecho selecionado, executa só ele.")
          ),
          this.txBar,
          this.tabs.list,
          this.results,
          this.data,
          this.diagram
        ),
        this.brief
      ),
      this.loading
    );
    this.editor = new Editor(
      this.editorHost,
      (scope) => void this.run(undefined, scope),
      (id, text) => {
        const item = this.scripts.find((s) => s.id === id);
        if (item) item.text = text;
        this.scheduleSave();
      }
    );
    this.scriptTabs.render(this.scripts, this.activeScriptId, false);
    window.addEventListener("pagehide", () => this.saveText());
    window.addEventListener("hashchange", () => void this.openLink());
    this.setBusy(false);
  }

  // ---------- Início ----------

  async init(): Promise<void> {
    if (!(await lockTab())) return this.showLocked();
    this.persist = await canPersist();
    if (this.persist) void deleteOrphans(loadSession()?.db ?? null);
    else {
      this.storageNotice.textContent =
        "Este navegador não permite guardar dados. Você pode praticar, mas o trabalho será perdido ao fechar a página.";
      this.storageNotice.hidden = false;
    }

    const session = this.persist ? loadSession() : null;
    if (session) await this.restore(session);
    const opened = await this.openLink();
    if (!this.workspace && !opened) this.start.show(true);
  }

  private showLocked(): void {
    const retry = this.button("Tentar de novo", () => location.reload(), "primary");
    document.body.append(
      h(
        "div",
        { class: "locked", role: "alert" },
        h("h1", {}, "O simulador já está aberto em outra aba"),
        h("p", {}, "Para não misturar os dados, use só uma aba por vez. Feche a outra e tente de novo."),
        retry
      )
    );
    retry.focus();
  }

  private async restore(session: NonNullable<ReturnType<typeof loadSession>>): Promise<void> {
    const saved = loadScripts();
    this.scripts = saved.items;
    this.activeScriptId = saved.activeId;
    this.editor.resetTabs(this.scripts, this.activeScriptId);
    this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
    try {
      await this.working("Abrindo seu trabalho…", async () => {
        const workspace = Workspace.restore(session);
        this.workspace = workspace;
        try {
          await workspace.reopen();
        } catch (error) {
          if (!(error instanceof LostDatabaseError)) throw error;
        }
      });
      if (!this.workspace!.engine) {
        const fromScratch = !this.workspace!.model;
        const recreate = await confirmDialog(
          "O banco salvo não pôde ser aberto",
          fromScratch
            ? "Seu SQL foi mantido no editor, mas as tabelas e os dados criados se perderam. Quer recriar o banco vazio?"
            : "O modelo e o seu SQL foram mantidos, mas as mudanças nos dados se perderam. Quer recriar o banco com os dados iniciais?",
          "Recriar banco"
        );
        if (!recreate) return this.showWithoutDatabase();
        await this.working("Recriando o banco…", () => this.workspace!.reset(this.persist));
      }
      this.showWorkspace();
    } catch (error) {
      this.showFailure(error);
    }
  }

  /** Abre o modelo do endereço, se houver. Devolve true se o link foi tratado. */
  private async openLink(): Promise<boolean> {
    let dsl: string | null;
    try {
      dsl = readModelLink(location.hash);
    } catch (error) {
      this.clearHash();
      this.start.show(!this.workspace, error);
      return true;
    }
    if (dsl === null) return false;
    this.clearHash();
    await this.import({ dsl, example: null, fill: true });
    return true;
  }

  private clearHash(): void {
    history.replaceState(null, "", location.pathname + location.search);
  }

  // ---------- Modelo ----------

  private async import(source: Source): Promise<void> {
    if (this.busy) return;
    const dsl = source.dsl;
    // O modelo de um exemplo que chega por link, arquivo ou texto traz também os dados da aula
    if (dsl !== null && !source.example && source.fill) {
      // Os exemplos se chamavam "NExT …": links e arquivos antigos continuam valendo
      const current = dsl.replace(/^(\s*titulo\s+")NExT /m, "$1Neko ");
      const example = EXAMPLES.find((e) => sameText(e.dsl, current));
      if (example) source = { dsl, example };
    }
    if (this.workspace) {
      if (dsl !== null) {
        try {
          buildModel(dsl); // não faz sentido perguntar sobre a troca se o modelo tem erro
        } catch (error) {
          return this.start.show(false, error);
        }
      }
      if (dsl !== null) {
        const replace = await confirmDialog(
          "Trocar de modelo?",
          "O banco atual e os scripts abertos serão substituídos. Se quiser guardar o seu SQL, baixe-o antes pelo menu.",
          "Trocar modelo"
        );
        if (!replace) return;
      }
    }
    if (source.dsl === null && (this.workspace || source.title === undefined)) {
      const title = await textDialog({
        title: "Começar um banco vazio?",
        text: this.workspace
          ? "O banco atual e os scripts abertos serão substituídos. Se quiser guardar o seu SQL, baixe-o antes pelo menu."
          : undefined,
        label: "Nome do banco (opcional)",
        value: source.title?.trim() ?? "",
        placeholder: EMPTY_DB_TITLE,
        maxLength: MAX_DB_TITLE,
        action: "Criar banco vazio"
      });
      if (title === null) return;
      source = { ...source, title };
    }
    try {
      const { workspace, notices } = await this.working("Criando o banco…", () => Workspace.create(source, this.persist));
      const previous = this.workspace;
      this.workspace = workspace;
      this.notices.replaceChildren();
      if (this.persist && !saveSession(workspace.session)) {
        this.notify("O navegador está sem espaço. O trabalho será perdido ao fechar a página.");
      }
      void previous?.dispose();

      const starterSql =
        source.dsl === null
          ? "-- Banco vazio. Crie suas tabelas com CREATE TABLE e clique em Executar.\n"
          : (() => {
              const first = workspace.engine!.schema.tables.find((t) => t.kind === "table");
              return `-- Escreva seu SQL aqui e clique em Executar\n${
                source.example?.firstQuery ?? (first ? `SELECT * FROM ${first.ident};` : "")
              }\n`;
            })();
      this.scripts = [{ id: "s1", name: "script-1.sql", text: starterSql }];
      this.activeScriptId = "s1";
      this.nextScriptNum = 2;
      this.editor.resetTabs(this.scripts, this.activeScriptId);
      this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
      this.saveText();
      this.start.hide();
      notices.forEach((text) => this.notify(text));
      this.showWorkspace();
      this.editor.focus();
    } catch (error) {
      this.start.show(!this.workspace, error);
    }
  }

  private showWorkspace(): void {
    const { model, session, engine } = this.workspace!;
    // Pelo título, o enunciado continua à vista quando o aluno altera o exemplo no Neko Model
    const example = model ? EXAMPLES.find((e) => e.id === session.exampleId || e.brief.title === model.title) : undefined;
    this.showTitle();
    this.resetButton.textContent = model ? "Restaurar dados" : "Limpar banco";
    this.brief.hidden = !example;
    this.brief.replaceChildren(...(example ? renderBrief(example.brief) : []));
    this.dataTable = null;
    this.setTx("I");
    this.resultViews.clear();
    this.results.replaceChildren(this.resultViewOf(this.activeScriptId));
    this.data.replaceChildren(h("p", { class: "empty" }, "Escolha “Ver dados” em uma tabela da lista."));
    this.tabs.select("result");
    this.showDiagram();
    this.schemaPanel.render(engine!.schema);
    this.editor.suggest(engine!.schema);
    this.editor.showError(null);
    this.setBusy(false);
  }

  private showWithoutDatabase(): void {
    const fromScratch = !this.workspace!.model;
    this.showTitle();
    this.resetButton.textContent = fromScratch ? "Limpar banco" : "Restaurar dados";
    this.showDiagram();
    this.setResultContent(
      this.activeScriptId,
      message(
        "info",
        "Sem banco de dados",
        fromScratch
          ? "Seus scripts continuam no editor. Use “Limpar banco” para criar um banco vazio ou, no menu, “Abrir exemplo ou modelo” para trocar."
          : "Seus scripts continuam no editor. Use “Restaurar dados” para recriar o banco ou, no menu, “Abrir exemplo ou modelo” para trocar."
      )
    );
    this.setBusy(false);
  }

  private showDiagram(): void {
    const { model, session, engine } = this.workspace!;
    const previous = this.diagram.querySelector("img")?.src;
    if (previous) URL.revokeObjectURL(previous);

    if (!model && (!engine || engine.schema.tables.length === 0)) {
      this.diagram.replaceChildren(
        h("p", { class: "empty" }, "Este banco ainda não tem tabelas. Crie uma tabela com CREATE TABLE para ver o diagrama aqui.")
      );
      return;
    }

    const ast = model ? model.ast : schemaToLogicalAst(engine!.schema, this.dbTitle());
    const dsl = model ? session.dsl! : stringifyLogicalAST(ast);
    const note = model
      ? "Este é o modelo importado. Mudanças feitas por SQL não aparecem aqui."
      : "Diagrama gerado das tabelas e views atuais do banco.";
    const link = h("a", { class: "button", href: nekoModelLink(dsl), target: "_blank", rel: "noopener" }, "Abrir no Neko Model ↗");
    try {
      // Em <img>, scripts e links dentro do SVG não funcionam
      const url = URL.createObjectURL(new Blob([renderDiagram(ast)], { type: "image/svg+xml" }));
      const list = [...ast.tables.map((t) => t.id), ...(model ? [] : (ast.views ?? []).map((v) => v.id))].join(", ");
      const image = h("img", { src: url, alt: `Diagrama lógico com as tabelas ${list}` });
      const zoom = this.button("Ampliar", () => {
        const large = image.classList.toggle("large");
        zoom.textContent = large ? "Ajustar à tela" : "Ampliar";
      });
      this.diagram.replaceChildren(
        h("div", { class: "diagram-bar" }, zoom, link, h("span", { class: "muted" }, note)),
        h("div", { class: "diagram", tabindex: 0, role: "region", "aria-label": "Diagrama" }, image)
      );
    } catch {
      this.diagram.replaceChildren(h("p", { class: "empty" }, "Não foi possível desenhar o diagrama deste modelo."), link);
    }
  }

  private async reset(): Promise<void> {
    if (!this.workspace || this.busy) return;
    const fromScratch = !this.workspace.model;
    const ok = await confirmDialog(
      fromScratch ? "Limpar o banco?" : "Restaurar os dados?",
      fromScratch
        ? "Todas as tabelas, views e dados criados serão apagados, voltando ao banco vazio. Os scripts abertos não mudam."
        : "As tabelas e os dados voltam ao estado inicial. Os scripts abertos não mudam.",
      fromScratch ? "Limpar banco" : "Restaurar dados"
    );
    if (!ok) return;
    try {
      await this.working(fromScratch ? "Limpando o banco…" : "Restaurando os dados…", () => this.workspace!.reset(this.persist));
      this.showWorkspace();
      this.setResultContent(
        this.activeScriptId,
        fromScratch
          ? message("success", "Banco limpo", "Todas as tabelas e dados foram apagados.")
          : message("success", "Dados restaurados", "O banco voltou ao estado inicial.")
      );
    } catch (error) {
      this.showFailure(error);
    }
  }

  // ---------- Abas de script ----------

  private newScriptId(): string {
    while (this.scripts.some((s) => s.id === `s${this.nextScriptNum}`)) this.nextScriptNum++;
    return `s${this.nextScriptNum++}`;
  }

  private syncActiveText(): void {
    const active = this.scripts.find((s) => s.id === this.activeScriptId);
    if (active) active.text = this.editor.textOf(active.id);
  }

  private resultViewOf(id = this.activeScriptId): HTMLElement {
    let view = this.resultViews.get(id);
    if (!view) {
      view = h("div", { class: "script-result" }, h("p", { class: "empty" }, "Execute um comando para ver o resultado aqui."));
      this.resultViews.set(id, view);
    }
    return view;
  }

  private setResultContent(id: string, ...nodes: HTMLElement[]): void {
    const view = this.resultViewOf(id);
    view.replaceChildren(...nodes);
    if (id === this.activeScriptId) {
      if (this.results.firstChild !== view) this.results.replaceChildren(view);
      this.results.scrollTop = 0;
    }
  }

  private selectScript(id: string): void {
    if (id === this.activeScriptId || !this.scripts.some((s) => s.id === id)) return;
    this.syncActiveText();
    this.activeScriptId = id;
    const target = this.scripts.find((s) => s.id === id)!;
    this.editor.activateTab(id, target.text);
    this.results.replaceChildren(this.resultViewOf(id));
    this.results.scrollTop = 0;
    this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
    this.scheduleSave();
    this.editor.focus();
  }

  private addScript(): void {
    if (this.busy || this.scripts.length >= MAX_SCRIPTS) return;
    this.syncActiveText();
    const id = this.newScriptId();
    const name = nextScriptName(this.scripts.map((s) => s.name));
    this.scripts.push({ id, name, text: "" });
    this.activeScriptId = id;
    this.editor.activateTab(id, "");
    this.results.replaceChildren(this.resultViewOf(id));
    this.results.scrollTop = 0;
    this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
    this.saveText();
    this.editor.focus();
  }

  private renameScript(id: string, rawName: string): void {
    const target = this.scripts.find((s) => s.id === id);
    if (!target) return;
    const others = this.scripts.filter((s) => s.id !== id).map((s) => s.name);
    target.name = normalizeScriptName(rawName, others, target.name);
    this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
    this.saveText();
    this.menu.refresh();
  }

  private async closeScript(id: string): Promise<void> {
    if (this.busy || this.scripts.length <= 1) return;
    this.syncActiveText();
    const index = this.scripts.findIndex((s) => s.id === id);
    if (index < 0) return;
    const target = this.scripts[index];
    if (target.text.trim().length > 0) {
      const ok = await confirmDialog(
        `Fechar ${target.name}?`,
        "O código escrito nesta aba será apagado. Se quiser guardá-lo, baixe o script pelo menu antes de fechar.",
        "Fechar aba"
      );
      if (!ok) return;
    }
    this.scripts.splice(index, 1);
    this.editor.removeTab(id);
    this.resultViews.delete(id);
    if (this.activeScriptId === id) {
      const next = this.scripts[Math.min(index, this.scripts.length - 1)];
      this.activeScriptId = next.id;
      this.editor.activateTab(next.id, next.text);
      this.results.replaceChildren(this.resultViewOf(next.id));
      this.results.scrollTop = 0;
    }
    this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
    this.saveText();
    this.editor.focus();
  }

  private async openSqlFiles(files: File[]): Promise<void> {
    if (this.busy) return;
    this.syncActiveText();
    const available = MAX_SCRIPTS - this.scripts.length;
    if (available <= 0) {
      this.notify(`O limite é de ${MAX_SCRIPTS} scripts abertos. Feche uma aba antes de abrir outro arquivo.`);
      return;
    }
    let list = files;
    if (files.length > available) {
      this.notify(`Só cabem mais ${available} abas (limite de ${MAX_SCRIPTS} scripts). Os arquivos extras foram ignorados.`);
      list = files.slice(0, available);
    }

    let totalBytes = scriptsByteLength(this.scripts);
    const encoder = new TextEncoder();
    let lastOpenedId: string | null = null;

    for (const file of list) {
      if (file.size > MAX_SCRIPTS_BYTES) {
        this.notify(`O arquivo ${file.name} passa do limite de 256 KB e não foi aberto.`);
        continue;
      }
      const text = await file.text();
      const bytes = encoder.encode(text).length;
      if (totalBytes + bytes > MAX_SCRIPTS_BYTES) {
        this.notify(`Abrir ${file.name} faria os scripts passarem do limite total de 256 KB.`);
        continue;
      }
      totalBytes += bytes;
      const id = this.newScriptId();
      const name = normalizeScriptName(file.name, this.scripts.map((s) => s.name), `script-${this.scripts.length + 1}`);
      this.scripts.push({ id, name, text });
      lastOpenedId = id;
    }

    if (lastOpenedId) {
      const opened = this.scripts.find((s) => s.id === lastOpenedId)!;
      this.activeScriptId = lastOpenedId;
      this.editor.activateTab(lastOpenedId, opened.text);
      this.results.replaceChildren(this.resultViewOf(lastOpenedId));
      this.results.scrollTop = 0;
      this.scriptTabs.render(this.scripts, this.activeScriptId, this.busy);
      this.saveText();
      this.editor.focus();
    }
  }

  // ---------- Execução ----------

  private async run(command?: string, scope: RunScope = "all"): Promise<void> {
    if (this.busy || !this.workspace?.engine) return;
    const tabId = this.activeScriptId;
    const { sql, offset } = command ? { sql: command, offset: 0 } : this.editor.target(scope);
    this.editor.showError(null, tabId);
    this.tabs.select("result");
    if (splitStatements(sql).length === 0) {
      this.setResultContent(
        tabId,
        message("info", "Não há comando para executar", "Escreva um comando SQL no editor, como SELECT * FROM e o nome de uma tabela.")
      );
      return;
    }
    for (const { operation, table } of findWholeTableWrites(sql)) {
      const action = operation === "DELETE" ? "apagar" : "alterar";
      const ok = await confirmDialog(
        `${operation} sem WHERE`,
        `Este comando pode ${action} todas as linhas de ${table.replace(/"/g, "")}. Para escolher só algumas, use WHERE.`,
        `${action[0].toUpperCase()}${action.slice(1)} todas`
      );
      if (!ok) return;
    }

    const outcome = await this.execute(sql, true);
    if (!outcome) return;
    const { schema } = this.workspace.engine;
    const explanation = outcome.error ? explainError(outcome.error, { sql, schema }) : null;
    this.setResultContent(tabId, renderOutcome(outcome, explanation, consequence(outcome, sql)));
    if (explanation?.range && !command) {
      this.editor.showError({ from: explanation.range.from + offset, to: explanation.range.to + offset }, tabId);
    }
    this.setTx(outcome.tx);
    this.schemaPanel.render(schema);
    this.editor.suggest(schema);
    if (!this.workspace.model) this.showDiagram();
  }

  private async explainSelect(): Promise<void> {
    if (this.busy || !this.workspace?.engine) return;
    const tabId = this.activeScriptId;
    const { sql, offset } = this.editor.target();
    this.editor.showError(null, tabId);
    this.tabs.select("result");

    let outcome: SelectStepsOutcome;
    this.setBusy(true, true);
    try {
      outcome = await buildSelectExecutionSteps(sql, this.tx, (probeSql) => this.workspace!.engine!.run(probeSql, false));
    } catch (error) {
      await this.recover(error);
      return;
    } finally {
      this.setBusy(false);
    }

    if (outcome.kind === "aborted") return;
    if (outcome.kind === "unsupported") {
      this.setResultContent(tabId, message("info", outcome.title, outcome.text));
      return;
    }
    if (outcome.kind === "sql-error") {
      const { schema } = this.workspace.engine;
      const explanation = explainError(outcome.outcome.error!, { sql: outcome.sql, schema });
      this.setResultContent(tabId, renderOutcome(outcome.outcome, explanation, "Nada foi alterado."));
      if (explanation.range) {
        const base = offset + outcome.statementStart;
        this.editor.showError({ from: explanation.range.from + base, to: explanation.range.to + base }, tabId);
      }
      return;
    }
    this.setResultContent(tabId, renderSelectSteps(outcome.plan));
  }

  /** Executa com tempo limite. Se for interrompido ou o banco cair, reabre e explica; nesse caso devolve null. */
  private async execute(sql: string, track: boolean): Promise<RunOutcome | null> {
    this.setBusy(true, true);
    try {
      return await this.workspace!.engine!.run(sql, track);
    } catch (error) {
      await this.recover(error);
      return null;
    } finally {
      this.setBusy(false);
    }
  }

  private async recover(error: unknown): Promise<void> {
    const inMemory = this.workspace!.session.db === null;
    this.tabs.select("result");
    this.setTx("I");
    try {
      await this.working("Reabrindo o banco…", () => this.workspace!.reopen());
      this.schemaPanel.render(this.workspace!.engine!.schema);
      if (!this.workspace!.model) this.showDiagram();
    } catch {
      this.showWithoutDatabase();
      return;
    }
    const kept = inMemory
      ? "Como este navegador não guarda dados, o banco voltou ao estado inicial."
      : "As mudanças desse comando foram desfeitas. O que você já tinha gravado antes continua no banco.";
    if (error instanceof InterruptedError && error.reason === "user") {
      this.setResultContent(this.activeScriptId, message("info", "Execução interrompida", kept));
    } else if (error instanceof InterruptedError) {
      this.setResultContent(
        this.activeScriptId,
        message("error", "O comando demorou mais de 10 segundos", "Ele pode não ter fim, como um WITH RECURSIVE sem condição de parada, ou combinar linhas demais por falta de uma condição no JOIN.", kept)
      );
    } else {
      this.setResultContent(
        this.activeScriptId,
        message("error", "O banco parou de responder", "Isso pode acontecer quando um comando usa memória demais.", kept)
      );
    }
  }

  private setTx(tx: TxStatus): void {
    this.tx = tx;
    this.txBar.hidden = tx === "I";
    this.txBar.className = `tx-bar ${tx === "E" ? "failed" : ""}`;
    const end = (command: string, label: string) => this.button(label, () => void this.run(command));
    this.txBar.replaceChildren(
      ...(tx === "T"
        ? ["Transação aberta: as mudanças ainda não foram gravadas.", end("COMMIT", "Gravar (COMMIT)"), end("ROLLBACK", "Desfazer (ROLLBACK)")]
        : tx === "E"
          ? ["Transação com erro: só é possível desfazer.", end("ROLLBACK", "Desfazer (ROLLBACK)")]
          : [])
    );
  }

  // ---------- Dados ----------

  private async showData(table: TableInfo): Promise<void> {
    if (this.busy) return;
    this.dataTable = table.name;
    this.tabs.show("data");
    this.tabs.list.scrollIntoView({ block: "nearest" }); // em telas pequenas, a grade fica longe da lista
  }

  private async refreshData(): Promise<void> {
    if (this.busy || !this.dataTable || !this.workspace?.engine) return;
    const table = this.workspace.engine.schema.tables.find((t) => t.name === this.dataTable);
    if (!table || this.tx === "E") {
      const reason = table
        ? "Desfaça a transação com erro para ver os dados."
        : `${this.dataTable} não existe mais neste banco.`;
      this.data.replaceChildren(h("p", { class: "empty" }, reason));
      return;
    }
    const pk = table.columns.filter((c) => c.isPk).map((c) => c.ident);
    const sql = `SELECT * FROM ${table.ident}${pk.length ? ` ORDER BY ${pk.join(", ")}` : ""} LIMIT ${MAX_ROWS}`;
    const outcome = await this.execute(sql, false);
    if (!outcome) return;
    this.setTx(outcome.tx);
    const result = outcome.results[0];
    if (!result) {
      this.data.replaceChildren(message("error", "Não foi possível ler os dados", outcome.error?.message ?? ""));
      return;
    }
    const name = table.name;
    const count = result.count === MAX_ROWS ? `primeiras ${MAX_ROWS} linhas` : plural(result.count, "linha", "linhas");
    this.data.replaceChildren(
      h("p", { class: "result-title" }, h("strong", {}, name), ` · ${count}`),
      h("pre", { class: "query" }, `${sql};`),
      dataGrid(`Dados de ${name}`, result.fields, result.rows)
    );
    if (result.count === 0) this.data.append(h("p", { class: "muted" }, "Esta tabela está vazia."));
  }

  // ---------- Nome do banco ----------

  /** O nome do banco aberto: o título do modelo ou o nome dado ao banco vazio. */
  private dbTitle(): string {
    const workspace = this.workspace;
    if (!workspace) return EMPTY_DB_TITLE;
    return workspace.model?.title ?? cleanDbTitle(workspace.session.title);
  }

  private showTitle(): void {
    const title = this.dbTitle();
    this.title.textContent = title;
    document.title = `${title} · Neko PG Sim`;
  }

  private async renameDb(): Promise<void> {
    const workspace = this.workspace;
    if (!workspace || workspace.model) return;
    const current = cleanDbTitle(workspace.session.title);
    const raw = await textDialog({
      title: "Renomear banco",
      label: "Nome do banco",
      value: current === EMPTY_DB_TITLE ? "" : current,
      placeholder: EMPTY_DB_TITLE,
      maxLength: MAX_DB_TITLE,
      action: "Renomear"
    });
    if (raw === null || this.workspace !== workspace) return;
    workspace.session = { ...workspace.session, title: cleanDbTitle(raw) };
    if (workspace.session.db) saveSession(workspace.session);
    this.showTitle();
    this.showDiagram();
  }

  // ---------- Menu ----------

  private activeDsl(): string | null {
    if (!this.workspace) return null;
    if (this.workspace.session.dsl !== null) return this.workspace.session.dsl;
    const schema = this.workspace.engine?.schema;
    return schema?.tables.some((t) => t.kind === "table") ? schemaToDsl(schema, this.dbTitle()) : null;
  }

  private menuSections(): MenuSection[] {
    this.syncActiveText();
    const { session, model, engine } = this.workspace ?? {};
    const activeScript = this.scripts.find((s) => s.id === this.activeScriptId) ?? this.scripts[0];
    const hasAnySql = this.scripts.some((s) => s.text.trim().length > 0);
    const dsl = this.activeDsl();
    const noDsl = !session
      ? "Abra um modelo primeiro."
      : dsl === null
        ? engine
          ? "Crie pelo menos uma tabela primeiro."
          : "Sem banco de dados aberto."
        : null;
    const noInitial = !session ? "Abra um modelo primeiro." : !model ? "Este banco começou vazio." : null;
    const parts = session && model ? splitInitialSql(session, model.ddl) : null;
    const title = this.dbTitle();
    const name = fileName(title);
    const noParts = noInitial ?? (parts ? null : "Neste trabalho, só o arquivo único está disponível.");
    const initial = (kind: InitialSql, suffix: string, sql = "") => () =>
      this.download(`${name}${suffix}.sql`, initialSqlFile(kind, title, sql));

    return [
      {
        title: "Modelo",
        items: [
          {
            icon: "📂",
            label: "Abrir exemplo ou modelo",
            action: () => this.start.show(!this.workspace),
            unavailable: this.busy && "Espere a execução terminar."
          },
          {
            icon: "✨",
            label: "Novo banco vazio",
            action: () => void this.import({ dsl: null, example: null }),
            unavailable: this.busy && "Espere a execução terminar."
          },
          {
            icon: "✏️",
            label: "Renomear banco",
            action: () => void this.renameDb(),
            unavailable: !session
              ? "Abra um modelo primeiro."
              : model
                ? "O nome vem do modelo. Para mudar, altere o título no Neko Model."
                : null
          },
          { icon: "💾", label: "Baixar modelo (.nkm)", action: () => this.download(`${name}.nkm`, dsl!), unavailable: noDsl },
          { icon: "🔗", label: "Copiar link do modelo", action: () => void this.copyLink(), unavailable: noDsl },
          { icon: "↗️", label: "Abrir no Neko Model", action: { href: dsl ? nekoModelLink(dsl) : "" }, unavailable: noDsl }
        ]
      },
      {
        title: "Baixar SQL",
        items: [
          {
            icon: "📝",
            label: `Meu SQL (${activeScript.name})`,
            action: () => this.download(activeScript.name, activeScript.text),
            unavailable: !activeScript.text.trim() && "Esta aba está vazia."
          },
          {
            icon: "📚",
            label: "Todos os scripts (.sql)",
            action: () => this.download(`${name}-scripts.sql`, combineScriptsFile(title, this.scripts)),
            unavailable:
              this.scripts.length < 2
                ? "Há apenas um script aberto."
                : !hasAnySql && "Os scripts estão vazios."
          },
          { icon: "📦", label: "Criação + dados iniciais", action: initial("all", "", session?.initialSql), unavailable: noInitial },
          { icon: "🧱", label: "Só a criação das tabelas", action: initial("ddl", "-criacao", parts?.ddl), unavailable: noParts },
          {
            icon: "🌱",
            label: "Só os dados iniciais",
            action: initial("data", "-dados", parts?.data),
            unavailable: noParts ?? (!hasRows(parts!.data) && "O modelo começou sem dados.")
          }
        ]
      },
      { title: "Sobre", items: [{ icon: "ℹ️", label: "Sobre o Neko PG Sim", action: showAbout }] }
    ];
  }

  private async copyLink(): Promise<void> {
    const dsl = this.activeDsl();
    if (!dsl) return;
    const url = simulatorLink(location.origin + location.pathname, dsl);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return showLink(url);
    }
    const long = url.length > LONG_LINK ? " Como é longo, alguns aplicativos podem cortá-lo: se não abrir, envie o arquivo .nkm." : "";
    this.notify(`Link copiado. Ele leva só o modelo, sem o seu SQL nem as mudanças nos dados.${long}`);
  }

  // ---------- Apoio ----------

  private button(label: string, onClick: () => void, kind = ""): HTMLButtonElement {
    return h("button", { type: "button", class: kind || false, click: onClick }, label);
  }

  private notify(text: string): void {
    for (const old of [...this.notices.children]) if (old.firstChild?.textContent === text) old.remove();
    const notice = h("div", { class: "notice" }, h("span", {}, text));
    notice.append(this.button("Fechar", () => notice.remove(), "small"));
    this.notices.append(notice);
  }

  private setBusy(busy: boolean, canStop = false): void {
    this.busy = busy;
    const ready = !busy && Boolean(this.workspace?.engine);
    this.runButton.disabled = !ready;
    this.stepButton.disabled = !ready;
    this.resetButton.disabled = busy || !this.workspace;
    this.stopButton.hidden = !(busy && canStop);
    this.scriptTabs.render(this.scripts, this.activeScriptId, busy);
    this.menu.refresh();
  }

  /** Mostra o progresso enquanto o banco é baixado, criado ou aberto. */
  private async working<T>(text: string, task: () => Promise<T>): Promise<T> {
    this.setBusy(true);
    this.loadingText.textContent = text;
    this.progress.removeAttribute("value");
    // Um <dialog> aberto cobre a página: o aviso precisa estar dentro dele para aparecer
    (document.querySelector("dialog[open]") ?? document.body).append(this.loading);
    this.loading.hidden = false;
    try {
      await loadAssets((ratio) => {
        this.loadingText.textContent = `Baixando o banco de dados (${Math.round(ratio * 100)}%). Isso só demora na primeira vez.`;
        this.progress.value = ratio;
      });
      this.loadingText.textContent = text;
      this.progress.removeAttribute("value");
      return await task();
    } finally {
      this.loading.hidden = true;
      this.setBusy(false);
    }
  }

  private showFailure(error: unknown): void {
    this.setBusy(false);
    this.setResultContent(
      this.activeScriptId,
      message("error", "Algo deu errado", error instanceof Error ? error.message : String(error), "Recarregue a página para tentar de novo. Seus scripts continuam no editor.")
    );
  }

  private scheduleSave(): void {
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => this.saveText(), 300);
  }

  private saveText(): void {
    clearTimeout(this.saveTimer);
    this.syncActiveText();
    if (!this.persist || !this.workspace) return;
    if (scriptsByteLength(this.scripts) > MAX_SCRIPTS_BYTES) {
      this.notify("Os scripts passaram do limite de 256 KB. Reduza ou baixe alguns scripts para continuar salvando no navegador.");
      return;
    }
    if (!saveScripts({ activeId: this.activeScriptId, items: this.scripts })) {
      this.notify("O navegador está sem espaço. As últimas edições nos scripts podem não ser salvas.");
    }
  }

  private download(name: string, text: string): void {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    h("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Diz ao aluno o que ficou gravado depois de um erro. */
function consequence({ tx }: RunOutcome, sql: string): string {
  if (tx === "E") return "A transação ficou com erro. Use ROLLBACK para desfazer e continuar.";
  if (hasCommit(sql)) return "O que veio antes do COMMIT foi gravado. O restante foi desfeito.";
  return splitStatements(sql).length > 1
    ? "Nada foi alterado: quando um comando falha, os outros da mesma execução também são desfeitos."
    : "Nada foi alterado.";
}
