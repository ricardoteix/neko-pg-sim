import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const base64url = (dsl: string) => Buffer.from(dsl).toString("base64url");
const editor = (page: Page) => page.getByLabel("Editor de SQL");
const result = (page: Page) => page.getByRole("tabpanel", { name: "Resultado" });
const dialog = (page: Page) => page.getByRole("dialog");
const ready = (page: Page) => expect(page.getByRole("button", { name: "Executar" })).toBeEnabled();

async function openExample(page: Page, name = "Agenda") {
  await page.goto("/");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await ready(page);
}

/** Digita como uma pessoa. O `fill` às vezes insere o texto antes de o CodeMirror registrar a seleção. */
async function write(page: Page, sql: string) {
  await editor(page).focus();
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText(sql);
}

async function run(page: Page, sql: string) {
  await write(page, sql);
  await page.getByRole("button", { name: "Executar" }).click();
  await ready(page);
}

async function choose(page: Page, action: string | RegExp) {
  await page.getByRole("button", { name: "Menu principal" }).click();
  await page.getByRole("menuitem", { name: action }).click();
}

async function downloadFrom(page: Page, action: string | RegExp) {
  const [file] = await Promise.all([page.waitForEvent("download"), choose(page, action)]);
  return { name: file.suggestedFilename(), text: readFileSync((await file.path())!, "utf8") };
}

async function importModel(page: Page, dsl: string, empty = false) {
  await page.goto("/");
  await page.getByLabel("Ou cole o código").fill(dsl);
  if (empty) await page.getByLabel("Começar com tabelas vazias").check();
  await page.getByRole("button", { name: "Criar banco" }).click();
}

test("primeira consulta, erro, alteração, recarregar e restaurar", async ({ page }) => {
  await openExample(page);
  await expect(page.getByRole("complementary", { name: "Enunciado" })).toContainText("Quem não tem nenhum e-mail");

  await page.getByRole("button", { name: "Executar" }).click(); // a consulta inicial já vem escrita
  await expect(result(page)).toContainText("6 linhas");
  await expect(result(page).getByRole("cell", { name: "Ana Souza" })).toBeVisible();

  await run(page, "SELECT * FROM Pessoas");
  await expect(result(page).getByRole("alert")).toContainText('Você quis dizer pessoa?');
  await expect(page.locator(".cm-sql-error")).toHaveText("Pessoas");
  await expect(result(page).locator("pre")).toBeHidden();

  await run(page, `UPDATE pessoa SET nome = 'Ana Maria' WHERE id_pessoa = 1; DELETE FROM telefone WHERE id_telefone = 7; INSERT INTO pessoa VALUES (7, 'Gil', NULL, NULL);`);
  await expect(result(page).getByRole("row", { name: /~ alterada/ })).toContainText("Ana Souza → Ana Maria");
  await expect(result(page).getByRole("row", { name: /− excluída/ })).toContainText("3000-0006");
  await expect(result(page).getByRole("row", { name: /\+ inserida/ })).toContainText("Gil");

  await page.waitForTimeout(500);
  await page.reload();
  await ready(page);
  await expect(editor(page)).toContainText("Ana Maria");
  await page.getByRole("button", { name: "Ver dados de pessoa", exact: true }).click();
  const data = page.getByRole("tabpanel", { name: "Dados da tabela" });
  await expect(data).toContainText('SELECT * FROM pessoa ORDER BY id_pessoa LIMIT 500;');
  await expect(data.getByRole("cell", { name: "Ana Maria" })).toBeVisible();

  await run(page, `DROP TABLE telefone`);
  await expect(page.getByRole("button", { name: "Ver dados de telefone" })).toHaveCount(0);
  await page.getByRole("button", { name: "Restaurar dados" }).click();
  await dialog(page).getByRole("button", { name: "Restaurar dados" }).click();
  await expect(result(page)).toContainText("Dados restaurados");
  await expect(page.getByRole("button", { name: "Ver dados de telefone" })).toBeVisible();
  await expect(editor(page)).toContainText('DROP TABLE telefone');
  await run(page, `SELECT nome FROM pessoa WHERE id_pessoa = 1`);
  await expect(result(page).getByRole("cell", { name: "Ana Souza" })).toBeVisible();
});

test("um erro desfaz a execução inteira e avisa", async ({ page }) => {
  await openExample(page);
  await run(page, `INSERT INTO pessoa VALUES (50, 'Nova', NULL, NULL);\nINSERT INTO telefone VALUES (90, 99, '1', 'casa');`);
  await expect(result(page).getByRole("alert")).toContainText("Nada foi alterado: quando um comando falha");
  await run(page, `SELECT * FROM pessoa WHERE id_pessoa = 50`);
  await expect(result(page)).toContainText("0 linhas");
});

test("executa só a seleção e marca o erro no lugar certo", async ({ page }) => {
  await openExample(page);
  await write(page, `SELECT 1;\nSELECT 2;\nSELECT nme FROM pessoa;`);
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Shift+Home");
  await page.keyboard.press("Control+Enter");
  await expect(result(page).getByRole("alert")).toContainText("nme");
  await expect(page.locator(".cm-sql-error")).toHaveText("nme");
});

test("Ctrl+Enter executa só o comando do cursor e Ctrl+Shift+Enter, o script todo", async ({ page }) => {
  await openExample(page);
  await write(page, `SELECT 'primeiro' AS qual;\nSELECT 'segundo' AS qual;`);
  await page.keyboard.press("Control+Home");
  await page.keyboard.press("Control+Enter");
  await expect(result(page)).toContainText("primeiro");
  await expect(result(page)).not.toContainText("segundo");
  await page.keyboard.press("Control+Shift+Enter");
  await expect(result(page)).toContainText("segundo");
});

test("a tabela sugerida pelo editor funciona", async ({ page }) => {
  await openExample(page, "Marketplace");
  await write(page, "SELECT * FROM ");
  await page.keyboard.type("colaborador");
  await page.getByRole("option", { name: "colaborador", exact: true }).click();
  await expect(editor(page)).toHaveText('SELECT * FROM colaborador');
  await page.getByRole("button", { name: "Executar" }).click();
  await expect(result(page)).toContainText("8 linhas");
  for (const sql of ["SELECT * FROM Colaborador", 'SELECT * FROM "colaborador"', "SELECT * FROM COLABORADOR"]) {
    await run(page, "SELECT 1 AS outra");
    await expect(result(page)).toContainText("1 linha");
    await run(page, sql);
    await expect(result(page)).toContainText("8 linhas");
  }
});

test("pede confirmação para DELETE sem WHERE", async ({ page }) => {
  await openExample(page);
  await write(page, `DELETE FROM telefone -- WHERE id_telefone = 1`);
  await page.getByRole("button", { name: "Executar" }).click();
  await expect(dialog(page)).toContainText("todas as linhas de telefone");
  await dialog(page).getByRole("button", { name: "Cancelar" }).click();
  await run(page, `SELECT * FROM telefone`);
  await expect(result(page)).toContainText("7 linhas");
  await write(page, `DELETE FROM telefone`);
  await page.getByRole("button", { name: "Executar" }).click();
  await dialog(page).getByRole("button", { name: "Apagar todas" }).click();
  await expect(result(page)).toContainText("7 linhas excluídas");
});

test("mostra e encerra a transação aberta", async ({ page }) => {
  await openExample(page);
  await run(page, `BEGIN; DELETE FROM telefone WHERE id_telefone = 1;`);
  await expect(page.getByText("Transação aberta")).toBeVisible();
  await run(page, "SELEC");
  await expect(page.getByText("Transação com erro")).toBeVisible();
  await page.getByRole("button", { name: "Desfazer (ROLLBACK)" }).click();
  await expect(page.getByText("Transação com erro")).toBeHidden();
  await run(page, `SELECT * FROM telefone`);
  await expect(result(page)).toContainText("7 linhas");
});

test("interrompe consultas sem fim e mantém os dados", async ({ page }) => {
  const endless = "WITH RECURSIVE r AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r";
  await openExample(page);
  await run(page, `INSERT INTO pessoa VALUES (8, 'Fica', NULL, NULL)`);
  await run(page, endless);
  await expect(result(page)).toContainText("demorou mais de 10 segundos");
  await write(page, endless);
  await page.getByRole("button", { name: "Executar" }).click();
  await page.getByRole("button", { name: "Interromper" }).click();
  await expect(result(page)).toContainText("Execução interrompida");
  await expect(editor(page)).toContainText("RECURSIVE");
  await run(page, `SELECT nome FROM pessoa WHERE id_pessoa = 8`);
  await expect(result(page).getByRole("cell", { name: "Fica" })).toBeVisible();
});

test("abre modelo por link e protege o trabalho atual", async ({ page }) => {
  const dsl = 'modeloLogico\ntitulo "Coração"\ntabela Ação {\n  id: int [pk, not null]\n  título: varchar(40) [not null]\n}';
  await page.goto(`/#/open?in=${base64url(dsl)}`);
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Coração");
  expect(new URL(page.url()).hash).toBe("");
  await page.getByRole("button", { name: "Executar" }).click();
  await expect(result(page)).toContainText("10 linhas");

  await run(page, "SELECT 'meu trabalho'");
  const other = base64url("modeloLogico\ntitulo \"Outro\"\ntabela B {\n  id: int [pk]\n}");
  await page.evaluate((value) => (location.hash = `#/open?in=${value}`), other);
  await dialog(page).getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("banner")).toContainText("Coração");
  await expect(editor(page)).toContainText("meu trabalho");
  await page.evaluate((value) => (location.hash = `#/open?in=${value}`), other);
  await dialog(page).getByRole("button", { name: "Trocar modelo" }).click();
  await expect(page.getByRole("banner")).toContainText("Outro");
  await ready(page);
  await expect.poll(() => page.evaluate(async () => (await indexedDB.databases()).length)).toBe(1); // o anterior foi apagado
});

test("recusa link danificado sem perder nada", async ({ page }) => {
  await page.goto("/#/open?in=abcde");
  await expect(dialog(page).getByRole("alert")).toContainText("incompleto ou danificado");
  await expect(page.getByRole("button", { name: "Voltar ao meu trabalho" })).toBeHidden();
});

test("importa arquivo conceitual, com avisos e tabelas vazias", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Arquivo .nkm").setInputFiles({
    name: "loja.nkm",
    mimeType: "text/plain",
    buffer: Buffer.from("chenER\nentidade Cliente {\n  id chave\n  nome\n}\nentidade Pedido {\n  numero chave\n}\nrelacionamento Faz\nCliente -- Faz : (0, N)\nFaz -- Pedido : (1, 1)")
  });
  await expect(page.getByLabel("Ou cole o código")).toHaveValue(/chenER/);
  await page.getByLabel("Começar com tabelas vazias").check();
  await page.getByRole("button", { name: "Criar banco" }).click();
  await ready(page);
  await expect(page.getByText("convertido para o modelo lógico")).toBeVisible();
  await page.getByRole("button", { name: "Ver dados de Cliente" }).click();
  await expect(page.getByText("Esta tabela está vazia.")).toBeVisible();
  await page.getByRole("tab", { name: "Diagrama" }).click();
  await expect(page.getByRole("img", { name: /Cliente, Pedido/ })).toBeVisible();
});

test("modelo com problema não altera o trabalho atual", async ({ page }) => {
  await openExample(page);
  const tryModel = async (dsl: string) => {
    if (!(await page.getByLabel("Ou cole o código").isVisible())) await choose(page, /^Abrir exemplo/);
    await page.getByLabel("Ou cole o código").fill(dsl);
    await page.getByRole("button", { name: "Criar banco" }).click();
    return dialog(page).getByRole("alert");
  };
  await expect(await tryModel("modeloLogico\ntabela A {\n  id: int [pk]\n}\n???")).toContainText("linha 5");
  const badType = await tryModel("modeloLogico\ntabela A {\n  id: int [pk]\n  cor: matiz\n}");
  await page.getByRole("button", { name: "Trocar modelo" }).click(); // só o banco sabe quais tipos existem
  await expect(badType).toContainText("O tipo matiz, usado em A.cor");
  await page.getByRole("button", { name: "Voltar ao meu trabalho" }).click();
  await run(page, `SELECT * FROM pessoa`);
  await expect(result(page)).toContainText("6 linhas");
});

test("HTML em dados e modelos aparece como texto", async ({ page }) => {
  const attack = "<img src=x onerror=window.hacked=1>";
  await importModel(
    page,
    `modeloLogico\ntitulo "${attack}"\ntabela A {\n  id: int [pk, not null]\n  "${attack}": text\n}\nnota N1 "<script>window.hacked=1</script>"\nN1 .. A`
  );
  await ready(page);
  await run(page, `SELECT '${attack}' AS "${attack}"`);
  await expect(result(page).getByRole("cell", { name: attack })).toBeVisible();
  await expect(page.getByRole("banner")).toContainText(attack);
  await page.getByRole("tab", { name: "Diagrama" }).click();
  const image = page.getByRole("img", { name: /Diagrama lógico/ });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as { hacked?: number }).hacked)).toBeUndefined();
});

test("segunda aba não abre o banco", async ({ page, context }) => {
  await openExample(page);
  const second = await context.newPage();
  await second.goto("/");
  await expect(second.getByRole("alert")).toContainText("já está aberto em outra aba");
  await page.close();
  await second.getByRole("button", { name: "Tentar de novo" }).click();
  await ready(second);
  await expect(second.getByRole("banner")).toContainText("Neko Agenda");
});

test("recria o banco quando o navegador o apagou", async ({ page }) => {
  await openExample(page);
  await run(page, "SELECT 'guardado'");
  await page.waitForTimeout(500);
  // Sai da página para soltar o banco e o apaga, como faria uma limpeza do navegador
  await page.goto("/apple-touch-icon.png");
  await page.evaluate(async () => {
    for (const { name } of await indexedDB.databases()) {
      await new Promise((done) => (indexedDB.deleteDatabase(name!).onsuccess = done));
    }
  });
  await page.goto("/");
  await dialog(page).getByRole("button", { name: "Cancelar" }).click(); // sem banco, os arquivos continuam disponíveis
  expect((await downloadFrom(page, /^Criação \+ dados/)).text).toContain("Ana Souza");
  expect((await downloadFrom(page, /^Só os dados/)).text).toContain("Ana Souza");
  await page.reload();
  await dialog(page).getByRole("button", { name: "Recriar banco" }).click();
  await ready(page);
  await expect(editor(page)).toContainText("guardado");
  await run(page, `SELECT * FROM pessoa`);
  await expect(result(page)).toContainText("6 linhas");
});

test("funciona sem armazenamento, com aviso", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { value: { open: () => { throw new Error("bloqueado"); } } });
  });
  await openExample(page);
  await expect(page.getByText("o trabalho será perdido ao fechar")).toBeVisible();
  await run(page, `INSERT INTO pessoa VALUES (9, 'Z', NULL, NULL); SELECT * FROM pessoa`);
  await expect(result(page)).toContainText("7 linhas");
  await write(page, "SELECT COUNT(*) FROM generate_series(1, 100000000000)");
  await page.getByRole("button", { name: "Executar" }).click();
  await page.getByRole("button", { name: "Interromper" }).click();
  await expect(result(page)).toContainText("voltou ao estado inicial");
});

test("baixa o SQL do editor", async ({ page }) => {
  await openExample(page);
  await write(page, "SELECT 'ação';");
  expect(await downloadFrom(page, /^Meu SQL/)).toEqual({ name: "script-1.sql", text: "SELECT 'ação';" });
});

test("não envia nada do aluno pela rede", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    const local = request.url().startsWith("http://localhost:4173/") || /^(blob|data):/.test(request.url());
    if (!local || request.method() !== "GET" || request.postData()) sent.push(request.url());
    if (/SEGREDO/i.test(decodeURIComponent(request.url()))) sent.push(request.url());
  });
  await importModel(page, 'modeloLogico\ntitulo "Segredo"\ntabela Segredo {\n  id: int [pk, not null]\n}');
  await ready(page);
  await run(page, `SELECT 'SEGREDO' FROM "Segredo"`);
  await expect(result(page)).toContainText("10 linhas");
  await run(page, "SELECT * FROM Segredo");
  await expect(result(page).getByRole("alert")).toContainText('Escreva com aspas duplas: "Segredo".');
  expect(sent).toEqual([]);
});

test("sem problemas de acessibilidade detectáveis", async ({ page }) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  };
  await page.goto("/");
  await expect(dialog(page)).toBeVisible();
  await check();
  await page.getByRole("button", { name: /Agenda/ }).click();
  await ready(page);
  await page.locator(".schema summary").first().click();
  await run(page, `UPDATE pessoa SET nome = 'X' WHERE id_pessoa = 1; DELETE FROM email WHERE id_email = 1; SELECT * FROM pessoa; SELECT 1 + 'a'`);
  await check();
  await run(page, `BEGIN; UPDATE pessoa SET nome = 'X' WHERE id_pessoa = 1; DELETE FROM email WHERE id_email = 1; SELECT * FROM pessoa`);
  await check();
  await page.getByRole("tab", { name: "Diagrama" }).click();
  await check();
  await page.getByRole("button", { name: "Menu principal" }).click();
  await check();
  await page.getByRole("menuitem", { name: /^Sobre/ }).click();
  await check();
  await dialog(page).getByRole("button", { name: "Fechar", exact: true }).click();
  await run(page, "SELECT tipo, COUNT(*) FROM telefone GROUP BY tipo; SELECT nome FROM pessoa");
  for (const button of await result(page).getByRole("button", { name: "Gráfico" }).all()) await button.click();
  await check();
  await result(page).getByRole("combobox", { name: "Tipo" }).selectOption("Pizza");
  await check();
});

test("abre o modelo do exemplo no Neko Model", async ({ page, context }) => {
  // Página falsa: o teste não depende do site publicado do Neko Model
  await context.route("https://ricardoteix.github.io/**", (route) => route.fulfill({ contentType: "text/html", body: "ok" }));
  await openExample(page);
  await page.getByRole("tab", { name: "Diagrama" }).click();
  const [tab] = await Promise.all([context.waitForEvent("page"), page.getByRole("link", { name: /Neko Model/ }).click()]);
  await tab.waitForURL(/neko-model/);
  const value = /in=([\w-]+)/.exec(new URL(tab.url()).hash)![1]!;
  expect(Buffer.from(value, "base64url").toString()).toBe(readFileSync("exemplos/01-neko-agenda.nkm", "utf8"));
  await expect(page.getByRole("banner")).toContainText("Neko Agenda");
});

test("reconhece o exemplo aberto por link com o nome antigo NExT", async ({ page }) => {
  const dsl = readFileSync("exemplos/02-neko-marketplace.nkm", "utf8").replace('titulo "Neko ', 'titulo "NExT ');
  await page.goto(`/#/open?in=${base64url(dsl)}`);
  await ready(page);
  await expect(page.getByRole("complementary", { name: "Enunciado" }).getByRole("heading", { name: "Pratique" })).toBeVisible();
  await run(page, "SELECT * FROM colaborador");
  await expect(result(page)).toContainText("Otávio Reis");
});

test("os desafios ficam à vista em janelas menores e em exemplos abertos por link", async ({ page }) => {
  const brief = page.getByRole("complementary", { name: "Enunciado" });
  const dsl = readFileSync("exemplos/02-neko-marketplace.nkm", "utf8");
  await page.setViewportSize({ width: 1093, height: 615 }); // notebook de 1366x768 com zoom de 125%
  await page.goto(`/#/open?in=${base64url(dsl)}`);
  await ready(page);
  await expect(brief.getByRole("heading", { name: "Pratique" })).toBeInViewport();
  await run(page, "SELECT * FROM colaborador");
  await expect(result(page)).toContainText("Otávio Reis"); // dados da aula, não os fictícios

  const edited = dsl.replace("cidade: varchar(80)", "cidade: varchar(90)");
  await page.evaluate((value) => (location.hash = `#/open?in=${value}`), base64url(edited));
  await dialog(page).getByRole("button", { name: "Trocar modelo" }).click();
  await ready(page);
  await expect(brief).toContainText("Quais produtos nunca foram vendidos?");
});

test("mostra o resultado como gráfico e permite ajustá-lo", async ({ page }) => {
  await openExample(page, "Marketplace");
  await run(page, "SELECT nome, preco, estoque FROM produto ORDER BY id_produto; SELECT status, COUNT(*) AS total FROM pedido GROUP BY status");
  const [first, second] = [result(page).locator(".result").nth(0), result(page).locator(".result").nth(1)];
  await expect(first.getByRole("table")).toBeVisible(); // a tabela vem primeiro

  await first.getByRole("button", { name: "Gráfico" }).press("Enter");
  await expect(first.getByRole("img", { name: /barras: preco por nome/ })).toContainText("Monitor 24 polegadas");
  await expect(first.locator("svg")).toContainText("899.00");
  await expect(first.getByRole("table")).toBeHidden();
  await expect(second.getByRole("table")).toBeVisible();

  await first.getByLabel("Medida").selectOption("estoque");
  await expect(first.getByRole("img", { name: /estoque por nome/ })).toBeVisible();
  await expect(first.getByLabel("Medida")).toBeFocused();
  await first.getByRole("button", { name: "Tabela" }).click();
  await expect(first.getByRole("cell", { name: "899.00" })).toBeVisible();

  await second.getByRole("button", { name: "Gráfico" }).click();
  await second.getByLabel("Tipo").selectOption("Pizza");
  await expect(second.getByRole("listitem").filter({ hasText: "pago" })).toContainText("2 (33,3%)");

  await run(page, "SELECT nome FROM produto; SELECT nome FROM produto WHERE false; UPDATE produto SET estoque = 1 WHERE id_produto = 1 RETURNING nome, estoque");
  await expect(result(page).getByRole("button", { name: "Gráfico" })).toHaveCount(1); // só o SELECT com linhas
  await result(page).getByRole("button", { name: "Gráfico" }).click();
  await expect(result(page)).toContainText("Sem gráfico para este resultado");
});

test("HTML em rótulo de gráfico aparece como texto", async ({ page }) => {
  const attack = "<img src=x onerror=window.hacked=1>";
  await openExample(page);
  await run(page, `SELECT * FROM (VALUES ('${attack}', 1), ('b', 2)) t ("${attack}", total)`);
  await result(page).getByRole("button", { name: "Gráfico" }).click();
  await expect(result(page).locator("svg")).toContainText(attack);
  await result(page).getByLabel("Tipo").selectOption("Pizza");
  await expect(result(page).locator(".legend")).toContainText(attack);
  expect(await page.evaluate(() => (window as { hacked?: number }).hacked)).toBeUndefined();
});

test("o gráfico cabe na tela do celular", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openExample(page, "Marketplace");
  await run(page, "SELECT nome, preco FROM produto");
  await result(page).getByRole("button", { name: "Gráfico" }).click();
  await expect(result(page).locator("svg")).toContainText("Introdução a SQL");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const overflow = await result(page).locator("svg").evaluate((svg) => {
    const box = svg.getBoundingClientRect();
    return [...svg.querySelectorAll("text")].filter((t) => t.getBoundingClientRect().right > box.right + 1 || t.getBoundingClientRect().left < box.left - 1).length;
  });
  expect(overflow).toBe(0);
});

test("baixa o modelo, as tabelas e os dados iniciais pelo menu", async ({ page }) => {
  await openExample(page);
  await run(page, "UPDATE pessoa SET nome = 'MUDOU' WHERE id_pessoa = 1");
  const dsl = readFileSync("exemplos/01-neko-agenda.nkm", "utf8");
  expect(await downloadFrom(page, /^Baixar modelo/)).toEqual({ name: "neko-agenda.nkm", text: dsl });

  const all = await downloadFrom(page, /^Criação \+ dados/);
  expect(all.name).toBe("neko-agenda.sql");
  expect(all.text).toContain("Não inclui as mudanças");
  expect(all.text).toContain("Ana Souza");
  expect(all.text).not.toContain("MUDOU");

  const ddl = await downloadFrom(page, /^Só a criação/);
  expect([ddl.name, /CREATE TABLE/.test(ddl.text), /INSERT/.test(ddl.text)]).toEqual(["neko-agenda-criacao.sql", true, false]);
  const data = await downloadFrom(page, /^Só os dados/);
  expect([data.name, /CREATE TABLE/.test(data.text), /INSERT/.test(data.text)]).toEqual(["neko-agenda-dados.sql", false, true]);
});

test("menu pelo teclado, com ações indisponíveis explicadas", async ({ page }) => {
  await importModel(page, "modeloLogico\ntabela A {\n  id: int [pk, not null]\n}", true);
  await ready(page);
  const button = page.getByRole("button", { name: "Menu principal" });
  const item = (name: RegExp) => page.getByRole("menuitem", { name });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(item(/^Abrir exemplo/)).toBeFocused();
  await page.keyboard.press("End");
  await expect(item(/^Sobre/)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(item(/^Só os dados/)).toBeFocused();
  await expect(item(/^Só os dados/)).toHaveAttribute("aria-disabled", "true");
  await expect(item(/^Só os dados/)).toContainText("O modelo começou sem dados");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible(); // nada acontece
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await page.getByRole("heading", { name: "Neko PG Sim" }).click();
  await expect(page.getByRole("menu")).toBeHidden();

  await write(page, "WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n FROM t) SELECT COUNT(*) FROM t");
  await page.getByRole("button", { name: "Executar" }).click();
  await button.click();
  await expect(item(/^Abrir exemplo/)).toContainText("Espere a execução terminar");
  await expect(item(/^Abrir exemplo/)).not.toContainText("Espere"); // atualiza com o menu aberto
});

test("copia um link que abre o mesmo modelo", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openExample(page, "Marketplace");
  await choose(page, /^Copiar link/);
  await expect(page.locator(".notice").filter({ hasText: "Link copiado" })).toContainText("alguns aplicativos podem cortá-lo");
  const url = await page.evaluate(() => navigator.clipboard.readText());

  await page.evaluate(() => (navigator.clipboard.writeText = () => Promise.reject(new Error("bloqueado"))));
  await choose(page, /^Copiar link/);
  await expect(dialog(page).getByRole("textbox")).toHaveValue(url);
  await dialog(page).getByRole("button", { name: "Fechar" }).click();

  await page.evaluate(() => localStorage.clear());
  await page.goto("about:blank");
  await page.goto(url);
  await ready(page);
  await run(page, "SELECT nome FROM colaborador");
  await expect(result(page)).toContainText("Otávio Reis");
});

test("Sobre mostra versão e licença", async ({ page }) => {
  const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
  await openExample(page);
  await choose(page, /^Sobre/);
  await expect(dialog(page).locator(".about-version")).toHaveText(new RegExp(`^Versão ${version} · PostgreSQL \\d+$`));
  await expect(dialog(page).getByRole("region", { name: "Destaques" }).getByRole("listitem")).toHaveCount(4);
  await expect(dialog(page)).toContainText("Nada é enviado a servidores");
  await expect(dialog(page)).toContainText("O uso comercial não é permitido");
  await expect(dialog(page).getByRole("link", { name: /PolyForm Noncommercial/ })).toHaveAttribute("target", "_blank");
  const response = await page.request.get("/licencas.txt");
  expect(await response.text()).toMatch(/pglite[\s\S]*Apache License[\s\S]*SIL OPEN FONT LICENSE/);
  const { violations } = await new AxeBuilder({ page }).include("dialog").analyze();
  expect(violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu principal" })).toBeFocused();

  await choose(page, /^Sobre/);
  await dialog(page).getByRole("button", { name: "Fechar janela Sobre" }).click();
  await expect(dialog(page)).toBeHidden();
  await choose(page, /^Sobre/);
  await dialog(page).getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(dialog(page)).toBeHidden();
});

test("logo e ícones da nova identidade", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".start-logo")).toBeVisible();
  for (const path of ["/favicon.ico", "/apple-touch-icon.png", "/logo-face.png", "/logo-circle.png"]) {
    const response = await page.request.get(path);
    expect(response.ok(), path).toBe(true);
  }
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "./favicon.ico");
  await page.setViewportSize({ width: 380, height: 800 });
  await expect(page.locator(".start-logo")).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: /Agenda/ }).click();
  await ready(page);
  const logo = page.getByRole("banner").locator("img.brand-logo");
  await expect(logo).toHaveAttribute("src", "./logo-face.png");
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("cria banco do zero, atualiza diagrama, exporta .nkm, recarrega e limpa", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Começar com um banco vazio/ }).click();
  await ready(page);

  await expect(page.getByRole("banner")).toContainText("Banco vazio");
  await expect(page.getByRole("complementary", { name: "Enunciado" })).toBeHidden();
  await expect(page.getByRole("complementary", { name: "Tabelas do banco" })).toContainText("Este banco não tem tabelas.");

  await page.getByRole("tab", { name: "Diagrama" }).click();
  await expect(page.getByRole("tabpanel", { name: "Diagrama" })).toContainText("Este banco ainda não tem tabelas");

  await page.getByRole("button", { name: "Menu principal" }).click();
  await expect(page.getByRole("menuitem", { name: /^Baixar modelo/ })).toContainText("Crie pelo menos uma tabela primeiro.");
  await expect(page.getByRole("menuitem", { name: /^Criação \+ dados/ })).toContainText("Este banco começou vazio.");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
  await page.keyboard.press("Escape");

  await run(
    page,
    `CREATE TABLE curso (id SERIAL PRIMARY KEY, nome VARCHAR(60) NOT NULL);
     CREATE TABLE aluno (id SERIAL PRIMARY KEY, nome VARCHAR(80) NOT NULL, curso_id INT NOT NULL REFERENCES curso (id));
     CREATE VIEW vw_alunos AS SELECT a.nome, c.nome AS curso FROM aluno a JOIN curso c ON c.id = a.curso_id;
     INSERT INTO curso (nome) VALUES ('SQL');
     INSERT INTO aluno (nome, curso_id) VALUES ('Bia', 1);`
  );
  await expect(page.getByRole("button", { name: "Ver dados de aluno" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ver dados de vw_alunos" })).toBeVisible();

  await page.getByRole("tab", { name: "Diagrama" }).click();
  const image = page.getByRole("img", { name: /curso, aluno, vw_alunos/ });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  const exported = await downloadFrom(page, /^Baixar modelo/);
  expect(exported.name).toBe("banco-vazio.nkm");
  expect(exported.text).toContain("table curso");
  expect(exported.text).toContain("curso ..> vw_alunos");

  await page.waitForTimeout(500);
  await page.reload();
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Banco vazio");
  await run(page, "SELECT nome, curso FROM vw_alunos");
  await expect(result(page).getByRole("cell", { name: "Bia" })).toBeVisible();

  await page.getByRole("button", { name: "Limpar banco" }).click();
  await dialog(page).getByRole("button", { name: "Limpar banco" }).click();
  await expect(result(page)).toContainText("Banco limpo");
  await expect(page.getByRole("complementary", { name: "Tabelas do banco" })).toContainText("Este banco não tem tabelas.");
  await expect(editor(page)).toContainText("vw_alunos");

  await choose(page, /^Abrir exemplo/);
  await page.getByRole("button", { name: /Agenda/ }).click();
  await dialog(page).getByRole("button", { name: "Trocar modelo" }).click();
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Neko Agenda");

  await choose(page, /^Novo banco vazio/);
  await dialog(page).getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("banner")).toContainText("Neko Agenda");
  await choose(page, /^Novo banco vazio/);
  await dialog(page).getByRole("button", { name: "Criar banco vazio" }).click();
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Banco vazio");
});

test("dá nome ao banco vazio, renomeia e guarda o nome", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nome do banco (opcional)").fill("Loja da Ana");
  await page.getByRole("button", { name: /Começar com um banco vazio/ }).click();
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Loja da Ana");
  await expect(page).toHaveTitle(/^Loja da Ana · /);

  await run(page, "CREATE TABLE produto (id SERIAL PRIMARY KEY, nome TEXT NOT NULL);");
  const exported = await downloadFrom(page, /^Baixar modelo/);
  expect(exported.name).toBe("loja-da-ana.nkm");
  expect(exported.text).toContain("Loja da Ana");

  await choose(page, /^Renomear banco/);
  await dialog(page).getByLabel("Nome do banco").fill("Loja da Bia");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("banner")).toContainText("Loja da Bia");

  await page.waitForTimeout(500);
  await page.reload();
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Loja da Bia");

  await choose(page, /^Novo banco vazio/);
  await dialog(page).getByLabel("Nome do banco (opcional)").fill("Escola");
  await dialog(page).getByRole("button", { name: "Criar banco vazio" }).click();
  await ready(page);
  await expect(page.getByRole("banner")).toContainText("Escola");

  await choose(page, /^Abrir exemplo/);
  await page.getByRole("button", { name: /Agenda/ }).click();
  await dialog(page).getByRole("button", { name: "Trocar modelo" }).click();
  await ready(page);
  await page.getByRole("button", { name: "Menu principal" }).click();
  await expect(page.getByRole("menuitem", { name: /^Renomear banco/ })).toContainText("O nome vem do modelo");
});

test("explica o SELECT passo a passo nas 7 etapas, com prévia, seleção e erro de apelido", async ({ page }) => {
  await openExample(page, "Marketplace");
  const stepButton = page.getByRole("button", { name: "Passo a passo" });

  await write(
    page,
    `SELECT d.nome AS depto, COUNT(*) AS equipe
     FROM colaborador c JOIN departamento d ON d.id_departamento = c.id_departamento
     WHERE c.salario >= 4000
     GROUP BY d.nome
     ORDER BY equipe DESC
     LIMIT 2;`
  );
  await stepButton.click();
  await ready(page);

  await expect(result(page)).toContainText("Ordem de execução do SELECT (5 · 1 · 2 · 3 · 4 · 6 · 7)");
  await expect(result(page).locator(".written-slot")).toHaveCount(7);
  await expect(result(page).locator(".written-slot").nth(4)).toContainText("HAVING — não usado nesta consulta");
  await expect(result(page).locator(".exec-steps > li")).toHaveCount(7);
  await expect(result(page).locator(".exec-steps > li").nth(0)).toContainText("8 linhas");
  await expect(result(page).locator(".exec-steps > li").nth(3)).toContainText("Não usado");

  await result(page).locator(".exec-steps > li").nth(2).locator("summary").click();
  await expect(result(page).locator(".exec-steps > li").nth(2)).toContainText("linhas no grupo");
  await result(page).locator(".exec-steps > li").nth(6).locator("summary").click();
  await expect(result(page).locator(".exec-steps > li").nth(6)).toContainText("2 linhas finais");

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);

  // Com vários comandos, analisa só a seleção e nunca executa o DELETE anterior
  await write(page, "DELETE FROM colaborador;\nSELECT nome FROM departamento;");
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Shift+Home");
  await stepButton.click();
  await ready(page);
  await expect(result(page).locator(".exec-steps > li")).toHaveCount(7);
  await run(page, "SELECT COUNT(*) FROM colaborador");
  await expect(result(page).getByRole("cell", { name: "8" })).toBeVisible();

  // Apelido definido no SELECT (5º) usado cedo demais no WHERE (2º)
  await write(page, "SELECT nome, salario * 12 AS anual FROM colaborador WHERE anual > 50000");
  await stepButton.click();
  await ready(page);
  await expect(result(page).getByRole("alert")).toContainText("O apelido anual ainda não existe no WHERE");
  await expect(page.locator(".cm-sql-error")).toHaveText("anual");

  // Comando que não é SELECT
  await write(page, "UPDATE departamento SET nome = 'X' WHERE false");
  await stepButton.click();
  await ready(page);
  await expect(result(page)).toContainText("O passo a passo é para consultas SELECT");
});

test("gerencia várias abas de script .sql no mesmo banco, lembrando o resultado de cada aba", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Começar com um banco vazio/ }).click();
  await ready(page);

  const bar = page.getByRole("region", { name: "Scripts SQL" });

  // Renomeia a 1ª aba e cria a tabela
  await bar.getByRole("button", { name: "Renomear script-1.sql" }).click();
  await bar.getByLabel("Nome do script").fill("01-tabelas");
  await bar.getByLabel("Nome do script").press("Enter");
  await expect(bar.getByRole("button", { name: "01-tabelas.sql", exact: true })).toHaveAttribute("aria-pressed", "true");
  await run(page, "CREATE TABLE nota (id SERIAL PRIMARY KEY, texto TEXT NOT NULL);");

  // Abre um arquivo .sql local na 2ª aba e insere linhas
  await bar.locator('input[type="file"]').setInputFiles({
    name: "02-dados.sql",
    mimeType: "text/plain",
    buffer: Buffer.from("INSERT INTO nota (texto) VALUES ('Primeira'), ('Segunda');")
  });
  await expect(bar.getByRole("button", { name: "02-dados.sql", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Executar" }).click();
  await ready(page);
  await expect(result(page)).toContainText("2 linhas inseridas");

  // Cria uma 3ª aba e consulta a tabela criada na 1ª e populada na 2ª
  await bar.getByRole("button", { name: /Novo script/ }).click();
  await expect(bar.getByRole("button", { name: "script-3.sql", exact: true })).toHaveAttribute("aria-pressed", "true");
  await run(page, "SELECT texto FROM nota ORDER BY id;");
  await expect(result(page).getByRole("cell", { name: "Primeira" })).toBeVisible();

  // Cada aba lembra o próprio código e o próprio painel Resultado
  await bar.getByRole("button", { name: "02-dados.sql", exact: true }).click();
  await expect(editor(page)).toContainText("INSERT INTO nota");
  await expect(result(page)).toContainText("2 linhas inseridas");

  await bar.getByRole("button", { name: "script-3.sql", exact: true }).click();
  await expect(result(page).getByRole("cell", { name: "Segunda" })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);

  // Baixa a aba ativa com seu nome e todos os scripts reunidos
  expect(await downloadFrom(page, /^Meu SQL/)).toEqual({
    name: "script-3.sql",
    text: "SELECT texto FROM nota ORDER BY id;"
  });
  const allScripts = await downloadFrom(page, /^Todos os scripts/);
  expect(allScripts.name).toBe("banco-vazio-scripts.sql");
  expect(allScripts.text).toContain("Script: 01-tabelas.sql");
  expect(allScripts.text).toContain("Script: 02-dados.sql");
  expect(allScripts.text).toContain("Script: script-3.sql");

  // Aba vazia fecha sem perguntar; aba com código pede confirmação
  await bar.getByRole("button", { name: /Novo script/ }).click();
  await bar.getByRole("button", { name: "Fechar script-4.sql" }).click();
  await expect(bar.getByRole("button", { name: "script-4.sql", exact: true })).toHaveCount(0);

  await bar.getByRole("button", { name: "Fechar 02-dados.sql" }).click();
  await dialog(page).getByRole("button", { name: "Cancelar" }).click();
  await expect(bar.getByRole("button", { name: "02-dados.sql", exact: true })).toBeVisible();
  await bar.getByRole("button", { name: "Fechar 02-dados.sql" }).click();
  await dialog(page).getByRole("button", { name: "Fechar aba" }).click();
  await expect(bar.getByRole("button", { name: "02-dados.sql", exact: true })).toHaveCount(0);

  // Recarregar preserva todas as abas abertas e a aba ativa; Limpar banco mantém os scripts
  await page.waitForTimeout(500);
  await page.reload();
  await ready(page);
  await expect(bar.getByRole("button", { name: "01-tabelas.sql", exact: true })).toBeVisible();
  await expect(bar.getByRole("button", { name: "script-3.sql", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Limpar banco" }).click();
  await dialog(page).getByRole("button", { name: "Limpar banco" }).click();
  await expect(bar.getByRole("button", { name: "01-tabelas.sql", exact: true })).toBeVisible();
  await expect(editor(page)).toContainText("SELECT texto FROM nota");
});
