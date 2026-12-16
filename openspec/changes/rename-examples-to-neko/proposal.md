## Why

Os três exemplos da aula usam a marca fictícia "NExT" (NExT Agenda, NExT Marketplace, NExT Logística). O projeto agora tem identidade própria, Neko, e os exemplos devem usar o mesmo nome do simulador e do Neko Model.

## What Changes

- Títulos dos modelos passam a ser **Neko Agenda**, **Neko Marketplace** e **Neko Logística** (`titulo` nos `.nkm`), o que muda o nome mostrado no cabeçalho, nos cartões da tela inicial e no minimundo.
- Textos dos minimundos (`exemplos/minimundos.md`, `exemplos/detalhe.md`) e o dado da loja na seed da Logística (`'NExT Marketplace'`) trocam "NExT" por "Neko".
- Arquivos renomeados: `0N-next-*.nkm` / `.seed.sql` → `0N-neko-*.nkm` / `.seed.sql`. Os arquivos baixados passam a se chamar `neko-agenda.nkm`, `neko-agenda.sql` etc., pois o nome vem do título.
- Um modelo antigo, com o título "NExT …", que chegue por link, arquivo ou texto continua sendo reconhecido como o exemplo correspondente (com minimundo, perguntas e dados).

## Capabilities

### New Capabilities

### Modified Capabilities
- `model-import`: o cenário "Abrir a Agenda" cita o exemplo pelo novo nome "Neko Agenda" e passa a valer também para o modelo com o nome antigo aberto por link.

## Impact

- `exemplos/` (6 arquivos renomeados, títulos e textos), `src/model/examples.ts` (imports), `src/app.ts` (reconhecimento do exemplo).
- Testes: `tests/unit/helpers.ts`, `examples.test.ts`, `export.test.ts`, `errors.test.ts`, `seed.test.ts`, `select-steps.test.ts`, `model.test.ts` e `tests/e2e/simulator.spec.ts`.
- Sessões salvas guardam o `exampleId` e a própria DSL: um banco já aberto continua funcionando e mostra o título antigo até ser recriado a partir do exemplo.
