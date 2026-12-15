import { describe, expect, it } from "vitest";
import { parseSelectClauses } from "../../src/sql/select-clauses";

describe("parseSelectClauses", () => {
  it("separa as 7 cláusulas ignorando palavras-chave dentro de parênteses e IS DISTINCT FROM", () => {
    const sql = `
      SELECT DISTINCT c.nome AS cliente,
             EXTRACT(YEAR FROM p.data_pedido) AS ano,
             COUNT(*) FILTER (WHERE p.status = 'pago') total
      FROM cliente c
      JOIN pedido p ON p.id_cliente = c.id_cliente
      WHERE p.status IS DISTINCT FROM 'cancelado'
        AND EXISTS (SELECT 1 FROM item_pedido i WHERE i.id_pedido = p.id_pedido ORDER BY i.id_produto LIMIT 1)
      GROUP BY 1, EXTRACT(YEAR FROM p.data_pedido)
      HAVING COUNT(*) >= 1
      ORDER BY total DESC
      LIMIT 5 OFFSET 1;
    `;
    const parsed = parseSelectClauses(sql);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const { value } = parsed;
    expect(value.distinct).toEqual({ text: "DISTINCT", isOn: false });
    expect(value.fromSources).toEqual(["cliente", "pedido"]);
    expect(value.hasJoin).toBe(true);
    expect(value.hasAggregateInSelect).toBe(true);
    expect(value.selectItems.map((i) => [i.alias, i.expr])).toEqual([
      ["cliente", "c.nome"],
      ["ano", "EXTRACT(YEAR FROM p.data_pedido)"],
      ["total", "COUNT(*) FILTER (WHERE p.status = 'pago')"]
    ]);
    expect(value.resolvedGroupByItems).toEqual(["c.nome", "EXTRACT(YEAR FROM p.data_pedido)"]);
    expect(value.clauses.where?.bodyText).toContain("IS DISTINCT FROM 'cancelado'");
    expect(value.clauses.having?.bodyText).toBe("COUNT(*) >= 1");
    expect(value.clauses.orderBy?.bodyText).toBe("total DESC");
    expect(value.clauses.limit?.fullText).toBe("LIMIT 5 OFFSET 1");
  });

  it.each([
    ["vazio", "  -- só comentário", "empty"],
    ["vários comandos", "SELECT 1; SELECT 2;", "multiple"],
    ["WITH", "WITH t AS (SELECT 1) SELECT * FROM t", "with"],
    ["UPDATE", "UPDATE pessoa SET nome = 'A'", "not-select"],
    ["UNION", "SELECT 1 UNION SELECT 2", "set-op"],
    ["INTO", "SELECT * INTO copia FROM pessoa", "into"],
    ["FOR UPDATE", "SELECT * FROM pessoa FOR UPDATE", "locking"]
  ])("recusa %s com motivo claro", (_, sql, expectedReason) => {
    const parsed = parseSelectClauses(sql);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.reason).toBe(expectedReason);
  });
});
