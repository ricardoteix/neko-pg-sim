import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getTxStatus, runSql } from "../../src/engine/core";
import type { SchemaInfo } from "../../src/engine/types";
import { buildSelectExecutionSteps } from "../../src/sql/select-steps";
import { database, exampleSql } from "./helpers";

let pg: PGlite;
let schema: SchemaInfo;

beforeAll(async () => {
  ({ pg, schema } = await database(exampleSql("02-neko-marketplace")));
});
afterAll(() => pg.close());

const runner = (sql: string) => runSql(pg, sql, schema, false);

describe("buildSelectExecutionSteps", () => {
  it("mede o funil completo das 7 etapas, inclusive JOIN com colunas homônimas e GROUP BY posicional", async () => {
    // Tanto `colaborador` quanto `departamento` têm a coluna `nome`
    const sql = `
      SELECT d.nome AS depto, COUNT(*) AS equipe
      FROM colaborador c
      JOIN departamento d ON d.id_departamento = c.id_departamento
      WHERE c.salario >= 4000
      GROUP BY 1
      HAVING COUNT(*) >= 2
      ORDER BY equipe DESC
      LIMIT 1;
    `;
    const outcome = await buildSelectExecutionSteps(sql, "I", runner);
    expect(outcome.kind).toBe("steps");
    if (outcome.kind !== "steps") return;

    const { writtenOrder, steps } = outcome.plan;
    expect(writtenOrder.map((w) => w.executionStep)).toEqual([5, 1, 2, 3, 4, 6, 7]);
    expect(writtenOrder.every((w) => w.used)).toBe(true);
    expect(steps.map((s) => s.step)).toEqual([1, 2, 3, 4, 5, 6, 7]);

    // 1º FROM/JOIN: todos os 8 colaboradores têm departamento; ambas as tabelas têm coluna `nome`
    expect(steps[0].badge).toBe("8 linhas");
    expect(steps[0].preview?.fields.filter((f) => f === "nome")).toHaveLength(2);
    expect(steps[0].preview?.rows.length).toBeLessThanOrEqual(5);

    // 2º WHERE: filtra salários >= 4000 (menos que 8 linhas)
    expect(steps[1].used).toBe(true);
    expect(steps[1].preview!.total).toBeLessThan(8);
    expect(steps[1].preview!.total).toBeGreaterThan(0);

    // 3º GROUP BY: mostra os grupos e a coluna "linhas no grupo"
    expect(steps[2].preview?.fields).toEqual(["nome", "linhas no grupo"]);
    const totalGroups = steps[2].preview!.total;
    expect(totalGroups).toBeGreaterThanOrEqual(2);

    // 4º HAVING: filtra grupos com >= 2 pessoas
    expect(steps[3].preview?.fields).toEqual(["nome", "linhas no grupo"]);
    expect(steps[3].preview!.total).toBeLessThanOrEqual(totalGroups);

    // 5º SELECT: projeta as 2 colunas e menciona os apelidos criados
    expect(steps[4].preview?.fields).toEqual(["depto", "equipe"]);
    expect(steps[4].explanation).toContain("`depto`");
    expect(steps[4].explanation).toContain("`equipe`");

    // 6º ORDER BY: reconhece que o apelido `equipe` já existe
    expect(steps[5].explanation).toContain("`equipe`");

    // 7º LIMIT: entrega 1 linha final
    expect(steps[6].badge).toBe("1 linha final");
    expect(steps[6].preview?.rows).toHaveLength(1);
    expect(await getTxStatus(pg)).toBe("I");
  });

  it("mantém as 7 etapas quando cláusulas são omitidas, em agregação implícita, DISTINCT, zero linhas e sem FROM", async () => {
    const zero = await buildSelectExecutionSteps("SELECT nome FROM departamento WHERE nome = 'Inexistente'", "I", runner);
    expect(zero.kind).toBe("steps");
    if (zero.kind === "steps") {
      expect(zero.plan.steps.map((s) => s.used)).toEqual([true, true, false, false, true, false, false]);
      expect(zero.plan.steps[0].preview?.total).toBeGreaterThan(0);
      expect(zero.plan.steps[1].badge).toBe("0 linhas");
      expect(zero.plan.steps[6].badge).toBe("0 linhas finais");
    }

    const agg = await buildSelectExecutionSteps("SELECT COUNT(*) AS total FROM colaborador", "I", runner);
    expect(agg.kind).toBe("steps");
    if (agg.kind === "steps") {
      expect(agg.plan.steps[2].used).toBe(false);
      expect(agg.plan.steps[2].badge).toBe("1 grupo");
      expect(agg.plan.steps[4].badge).toBe("1 linha · 1 coluna");
    }

    const distinct = await buildSelectExecutionSteps("SELECT DISTINCT nivel FROM formacao", "I", runner);
    expect(distinct.kind).toBe("steps");
    if (distinct.kind === "steps") {
      expect(distinct.plan.steps[4].clause).toBe("SELECT DISTINCT");
      expect(distinct.plan.steps[4].explanation).toContain("remove");
    }

    const noFrom = await buildSelectExecutionSteps("SELECT 2 + 2 AS soma", "I", runner);
    expect(noFrom.kind).toBe("steps");
    if (noFrom.kind === "steps") {
      expect(noFrom.plan.steps[0].used).toBe(false);
      expect(noFrom.plan.steps[4].preview?.rows).toEqual([["4"]]);
    }
  });

  it("preserva transação aberta mesmo em erro de SQL e impede escrita fora de transação", async () => {
    await runSql(pg, "CREATE SEQUENCE seq_teste", schema, false);
    const blocked = await buildSelectExecutionSteps("SELECT nextval('seq_teste')", "I", runner);
    expect(blocked.kind).toBe("sql-error"); // BEGIN READ ONLY impede alterar a sequência
    expect(await getTxStatus(pg)).toBe("I");

    await runSql(pg, "BEGIN; INSERT INTO categoria VALUES (99, 'Temporária')", schema, false);
    expect(await getTxStatus(pg)).toBe("T");

    const bad = await buildSelectExecutionSteps("SELECT coluna_inexistente FROM categoria", "T", runner);
    expect(bad.kind).toBe("sql-error");
    expect(await getTxStatus(pg)).toBe("T"); // SAVEPOINT evitou que a transação entrasse em erro "E"

    const good = await buildSelectExecutionSteps("SELECT nome FROM categoria WHERE id_categoria = 99", "T", runner);
    expect(good.kind).toBe("steps");
    if (good.kind === "steps") {
      expect(good.plan.steps[4].preview?.rows).toEqual([["Temporária"]]);
    }
    expect(await getTxStatus(pg)).toBe("T");

    await runSql(pg, "ROLLBACK; DROP SEQUENCE seq_teste", schema, false);
  });
});
