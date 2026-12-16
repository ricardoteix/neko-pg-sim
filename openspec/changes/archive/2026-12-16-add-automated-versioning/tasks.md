## 1. Histórico

- [x] 1.1 Criar as tags anotadas `v0.1.0` em `b82f092` e `v0.2.0` em `bc7cf4e`
- [x] 1.2 Criar `CHANGELOG.md` com as seções de `v0.1.0` e `v0.2.0`

## 2. Script de versão

- [x] 2.1 Copiar `scripts/bump-version.mjs` do Neko Model e adaptar: nível pelas changes arquivadas (`**BREAKING**` → major, senão minor), uma versão por push, patch só com `fix:`/`perf:`/`revert:` sem change, versão declarada no `package.json`, CHANGELOG com Features por change, Bug Fixes e Other Changes
- [x] 2.2 Adicionar `scripts/bump-version.d.mts` e testes em `tests/unit/bump-version.test.ts` (funções puras e um repositório git temporário cobrindo change, BREAKING, só fix, feat solto e versão declarada)

## 3. CI

- [x] 3.1 Atualizar `.github/workflows/deploy.yml`: `fetch-depth: 0`, bump antes dos testes (`--apply` na main, `--dry-run` em PR), commit/tag/push/GitHub Release após os testes, `contents: write` e `concurrency`

## 4. Versão 1.0.0

- [x] 4.1 Arquivar `add-result-charts`, `add-main-menu`, `add-empty-database`, `add-select-execution-steps`, `add-script-tabs` e `refresh-brand-and-about`, conferindo as specs principais
- [x] 4.2 Declarar `1.0.0` em `package.json` e `package-lock.json`, documentar o fluxo no `README.md` e conferir a prévia do script (`--dry-run`)
- [x] 4.3 Rodar typecheck e testes unitários
