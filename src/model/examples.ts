import agendaDsl from "../../exemplos/01-neko-agenda.nkm?raw";
import agendaSeed from "../../exemplos/01-neko-agenda.seed.sql?raw";
import marketplaceDsl from "../../exemplos/02-neko-marketplace.nkm?raw";
import marketplaceSeed from "../../exemplos/02-neko-marketplace.seed.sql?raw";
import logisticaDsl from "../../exemplos/03-neko-logistica.nkm?raw";
import logisticaSeed from "../../exemplos/03-neko-logistica.seed.sql?raw";
import minimundos from "../../exemplos/minimundos.md?raw";
import { parseBriefs, type Brief } from "./briefs";

export interface Example {
  id: string;
  level: number;
  topics: string;
  dsl: string;
  seed: string;
  brief: Brief;
  firstQuery: string;
}

const briefs = parseBriefs(minimundos);

export const EXAMPLES: Example[] = [
  {
    id: "agenda",
    level: 1,
    topics: "Primeiras consultas, NULL, JOIN e GROUP BY",
    dsl: agendaDsl,
    seed: agendaSeed,
    brief: briefs[0],
    firstQuery: "SELECT * FROM pessoa;"
  },
  {
    id: "marketplace",
    level: 2,
    topics: "N:M, GROUP BY e LEFT JOIN",
    dsl: marketplaceDsl,
    seed: marketplaceSeed,
    brief: briefs[1],
    firstQuery: "SELECT nome, preco FROM produto;"
  },
  {
    id: "logistica",
    level: 3,
    topics: "Especialização, FK composta e datas",
    dsl: logisticaDsl,
    seed: logisticaSeed,
    brief: briefs[2],
    firstQuery: "SELECT * FROM rota;"
  }
];
