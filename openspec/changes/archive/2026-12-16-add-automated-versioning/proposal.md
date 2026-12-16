## Why

A versão do app ficou parada em `0.2.0` desde o menu principal, embora seis entregas tenham sido publicadas depois. Não há tags, `CHANGELOG.md` nem processo para subir a versão. O Neko Model já resolve isso com um script no CI; aqui a unidade de entrega é a change do OpenSpec, então a versão deve subir quando uma change é arquivada.

## What Changes

- Script `scripts/bump-version.mjs`, copiado do Neko Model e adaptado: o nível vem das **changes arquivadas** desde a última tag, não dos commits.
  - change arquivada com `**BREAKING**` no `proposal.md` → major; senão → minor;
  - várias changes no mesmo push → uma só versão, com o maior nível;
  - sem change, só commits `fix:` → patch;
  - sem change e sem `fix:` (por exemplo, `feat:` solto) → sem versão; os commits esperam a próxima change e entram no CHANGELOG dela em "Other Changes";
  - versão declarada à mão no `package.json`, maior que a última tag e ainda sem tag → publicada como está (usado para o 1.0.0).
- `CHANGELOG.md` com cabeçalhos em inglês como no Neko Model: uma linha por change (assunto do commit `feat:`/`fix:` que criou a change, ou o nome dela), "Bug Fixes" e "Other Changes".
- CI (`deploy.yml`): na `main`, calcula a versão antes dos testes e do build (para o Sobre mostrar a versão certa); se tudo passar, faz o commit `chore(release): vX [skip ci]`, a tag anotada e a GitHub Release antes de publicar. Em pull requests, só mostra a prévia.
- Histórico: tags anotadas `v0.1.0` (MVP arquivado, `b82f092`) e `v0.2.0` (menu principal, `bc7cf4e`), e `CHANGELOG.md` inicial com essas duas versões.
- **1.0.0:** arquivar as seis changes concluídas e esta, e declarar `1.0.0` no `package.json`; o CI publica a `v1.0.0` com tudo desde a `v0.2.0`.

## Capabilities

### New Capabilities
- `release-versioning`: como a versão do app é calculada a partir das changes arquivadas, registrada no CHANGELOG e publicada.

### Modified Capabilities
<!-- Nenhuma: o Sobre já mostra a versão do package.json. -->

## Impact

- **Novos arquivos:** `scripts/bump-version.mjs` (+ declaração de tipos), `tests/unit/bump-version.test.ts`, `CHANGELOG.md`.
- **Alterados:** `.github/workflows/deploy.yml` (permissão `contents: write` na main, `fetch-depth: 0`), `package.json` e `package-lock.json` (1.0.0), `README.md`.
- **OpenSpec:** arquivamento de `add-result-charts`, `add-main-menu`, `add-empty-database`, `add-select-execution-steps`, `add-script-tabs`, `refresh-brand-and-about` e desta change, com as specs principais atualizadas.
- **Git:** tags `v0.1.0` e `v0.2.0`; o push precisa levar as tags (`git push --follow-tags`).
- Sem novas dependências.
