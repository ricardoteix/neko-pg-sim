## Context

Os exemplos ficam em `exemplos/` e são importados como texto por `src/model/examples.ts`. O título exibido vem do `titulo` da DSL; o minimundo vem de `exemplos/minimundos.md` (por ordem dos `##`). O app reconhece um modelo de exemplo que chega por link, arquivo ou texto comparando a DSL inteira com a do exemplo (`sameText` em `src/app.ts`), e restaura sessões pelo `exampleId` (`agenda`, `marketplace`, `logistica`) ou pelo título do minimundo.

## Goals / Non-Goals

**Goals:**
- Nenhum "NExT" visível para o aluno: títulos, minimundos, dados de exemplo e nomes de arquivos baixados.
- Links e arquivos `.nkm` antigos dos exemplos continuam abrindo com minimundo, perguntas e dados.

**Non-Goals:**
- Migrar sessões salvas no navegador (a DSL guardada mantém o título antigo até o aluno abrir o exemplo de novo).
- Mudar estrutura, tabelas ou dados dos exemplos além do nome.

## Decisions

- **Nome com grafia "Neko"** (não "NEKO"): igual a "Neko Model" e "Neko PG Sim". Artigos nos textos continuam corretos ("O Neko Marketplace", "A Neko Logística").
- **Renomear os arquivos** para `0N-neko-*`: mantém coerência com o título e com os nomes de download; os ids internos (`agenda`, `marketplace`, `logistica`) não mudam, então sessões salvas não quebram.
- **Reconhecer o nome antigo:** antes de comparar a DSL recebida com a do exemplo, troca-se no texto recebido o prefixo `titulo "NExT ` por `titulo "Neko `. É uma regra local e pequena; alternativa descartada: guardar cópias das DSLs antigas.

## Risks / Trade-offs

- [Link antigo de exemplo editado pelo aluno] → não é reconhecido como exemplo, como já acontecia antes; abre como modelo comum.
- [Bancos já salvos mostram "NExT …"] → aceito; some ao abrir o exemplo de novo pelo menu.
