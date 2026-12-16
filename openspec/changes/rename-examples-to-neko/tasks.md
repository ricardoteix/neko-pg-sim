## 1. Exemplos

- [x] 1.1 Renomear com `git mv` os arquivos `exemplos/0N-next-*.nkm` e `.seed.sql` para `0N-neko-*`
- [x] 1.2 Trocar `titulo "NExT …"` por `titulo "Neko …"` nos três `.nkm`
- [x] 1.3 Trocar "NExT" por "Neko" em `exemplos/minimundos.md` (títulos, tabela e links para os novos arquivos) e `exemplos/detalhe.md`
- [x] 1.4 Trocar `'NExT Marketplace'` por `'Neko Marketplace'` em `03-neko-logistica.seed.sql`

## 2. App

- [x] 2.1 Atualizar os imports em `src/model/examples.ts`
- [x] 2.2 Em `src/app.ts`, reconhecer como exemplo a DSL recebida com o título antigo `NExT` (normalizar para `Neko` antes de comparar)

## 3. Testes e documentação

- [x] 3.1 Atualizar nomes de arquivos e textos nos testes unitários (`helpers.ts`, `examples.test.ts`, `export.test.ts` etc.)
- [x] 3.2 Atualizar o e2e (títulos "Neko Agenda", downloads `neko-agenda.*`) e adicionar teste de link com o título antigo
- [x] 3.3 Conferir que não sobrou "NExT" fora do histórico (`openspec/changes/archive`, CHANGELOG)
- [x] 3.4 Rodar typecheck, testes unitários, e2e e build
