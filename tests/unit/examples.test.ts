import { describe, expect, it } from "vitest";
import { isValidCnpj, isValidCpf } from "../../src/seed/values";
import { database, ddlOf, EXAMPLES, readExample } from "./helpers";

/** Uma resposta correta para cada pergunta de exemplos/minimundos.md, na ordem. */
const ANSWERS: Record<(typeof EXAMPLES)[number], string[]> = {
  "01-next-agenda": [
    "SELECT nome FROM Pessoa WHERE apelido IS NULL",
    "SELECT p.nome, t.numero FROM Pessoa p JOIN Telefone t ON t.id_pessoa = p.id_pessoa WHERE t.tipo = 'celular'",
    "SELECT p.nome FROM Pessoa p LEFT JOIN Email e ON e.id_pessoa = p.id_pessoa WHERE e.id_email IS NULL"
  ],
  "02-next-marketplace": [
    "SELECT d.nome, COUNT(c.id_colaborador) FROM Departamento d LEFT JOIN Colaborador c USING (id_departamento) GROUP BY d.nome",
    "SELECT c.nome, s.nome FROM Colaborador c LEFT JOIN Colaborador s ON s.id_colaborador = c.id_supervisor",
    "SELECT nome FROM Produto WHERE id_produto NOT IN (SELECT id_produto FROM ItemPedido)",
    "SELECT c.nome, SUM(i.quantidade * i.preco_unitario) FROM Categoria c JOIN Produto p USING (id_categoria) JOIN ItemPedido i USING (id_produto) JOIN Pedido o USING (id_pedido) WHERE o.status <> 'cancelado' GROUP BY c.nome"
  ],
  "03-next-logistica": [
    "SELECT v.placa, c.nome FROM Veiculo v JOIN Entregador USING (id_veiculo) JOIN Colaborador c USING (id_colaborador) WHERE v.cor <> 'branco' OR NOT v.tem_adesivo",
    "SELECT id_pacote FROM Entrega GROUP BY id_pacote HAVING COUNT(*) > 1",
    "SELECT * FROM vw_andamento_rota WHERE entregues < qtd_pacotes_prevista",
    "SELECT o.tipo, c.telefone FROM Ocorrencia o JOIN Rota r USING (id_rota) JOIN Colaborador c ON c.id_colaborador = r.id_entregador WHERE o.resolvida_em IS NULL"
  ]
};

describe.each(EXAMPLES)("%s", (name) => {
  it("os dados respondem todas as perguntas", async () => {
    const { pg } = await database(ddlOf(readExample(`${name}.nkm`)) + readExample(`${name}.seed.sql`));
    const section = readExample("minimundos.md").split(/^## \d\. /m)[EXAMPLES.indexOf(name) + 1];
    expect(section.split("**Perguntas")[1].match(/^\d+\. /gm)).toHaveLength(ANSWERS[name].length);
    for (const sql of ANSWERS[name]) expect((await pg.query(sql)).rows.length, sql).toBeGreaterThan(0);
    await pg.close();
  });
});

it("os documentos da Logística são inválidos", () => {
  const sql = readExample("03-next-logistica.seed.sql");
  const cpfs = [...sql.matchAll(/'(\d{11})', '[a-z.]+@/g)].map((m) => m[1]);
  const cnpjs = [...sql.matchAll(/'(\d{14})'/g)].map((m) => m[1]);
  expect([cpfs.length, cnpjs.length]).toEqual([6, 3]);
  expect(cpfs.filter(isValidCpf)).toEqual([]);
  expect(cnpjs.filter(isValidCnpj)).toEqual([]);
  expect(isValidCpf("52998224725")).toBe(true); // confere o próprio validador
});
