## Context

O Neko Model publica versões com `scripts/bump-version.mjs` no CI: lê os commits desde a última tag `vX.Y.Z`, aplica Conventional Commits (`feat` → minor, `fix` → patch, `!`/`BREAKING CHANGE` → major), atualiza `package.json`, `package-lock.json` e `CHANGELOG.md`, faz commit `chore(release)` com `[skip ci]`, tag e GitHub Release.

Aqui o trabalho é organizado em changes do OpenSpec, e o `/opsx:archive` marca a entrega (specs principais atualizadas). O CI atual (`deploy.yml`) testa, gera o build dentro do e2e (`npm run test:e2e` também gera `dist/`) e publica no GitHub Pages, com `contents: read`.

## Goals / Non-Goals

**Goals:**
- Versão calculada automaticamente a partir das changes arquivadas, a cada push na `main`.
- Site publicado sempre com a versão nova no Sobre.
- Histórico coerente: `v0.1.0`, `v0.2.0`, `v1.0.0`.

**Non-Goals:**
- "Novidades desta versão" no Sobre.
- Pacote compartilhado com o Neko Model (o script é copiado).
- Tags para as versões 0.3–0.8, que nunca foram exibidas.

## Decisions

- **Gatilho = pasta nova em `openspec/changes/archive/`.** `git diff --name-only --diff-filter=A <tag>..HEAD -- openspec/changes/archive` e pega os `proposal.md` novos; o nome da change é o da pasta sem o prefixo `AAAA-MM-DD-`. Alternativa (ler `openspec list`) descartada: o CI precisaria da CLI e o diff já diz o que foi entregue no período.
- **Nível da change:** `**BREAKING**` no `proposal.md` → major; caso contrário, minor. É a marcação que o próprio OpenSpec pede nas propostas; não precisa de campo novo.
- **Uma versão por push**, com o maior nível entre as changes; duas tags no mesmo commit confundiriam o histórico.
- **Commits soltos:** sem change, `fix:`/`perf:`/`revert:` → patch; `feat:` e outros → nenhuma versão. Um commit é "da change" quando alterou arquivos em `openspec/changes/<nome>/` de uma change arquivada no período; os demais `feat:` vão para "Other Changes" quando houver versão.
- **Texto da change no CHANGELOG:** assunto do commit mais antigo que adicionou `openspec/changes/<nome>/proposal.md`, se for `feat:` ou `fix:` (sem o prefixo); senão, o nome da change. Os assuntos dos commits estão em inglês, como os cabeçalhos.
- **Versão declarada:** se o `package.json` tiver versão maior que a última tag e sem tag própria, ela é publicada como está, com o CHANGELOG do período. Resolve o 1.0.0 sem caso especial e permite pular versão à mão no futuro.
- **Ordem no CI:** `checkout (fetch-depth: 0)` → `npm ci` → bump (`--apply` só em push na main; `--dry-run` em PR) → testes unitários → e2e + build → upload → se houve versão: commit, tag anotada, push com tags e `gh release create` → deploy. O bump vem antes do build porque `__APP_VERSION__` é lido do `package.json` no build. Se algum teste falhar, nada é commitado nem publicado.
- **Permissões:** o job de teste passa a ter `contents: write` (necessário para o push do release); `concurrency` evita dois releases ao mesmo tempo.
- **Tipos:** o script é `.mjs`, como o do NM; uma declaração `scripts/bump-version.d.mts` permite importá-lo nos testes em TypeScript estrito.

## Risks / Trade-offs

- [Push das tags antigas esquecido] → o CI não encontraria `v0.2.0` e o CHANGELOG do 1.0.0 incluiria o MVP; o README e o resumo pedem `git push --follow-tags` (as tags são anotadas, então vão junto).
- [Commit do release falha porque alguém fez push no meio] → o deploy não acontece; basta rodar de novo o workflow, como no NM.
- [Depois do release, a `main` local fica um commit atrás] → `git pull` antes do próximo commit, como no NM.
- [`feat:` sem change fica sem versão por muito tempo] → é intencional; o CHANGELOG da próxima change o registra.

## Migration Plan

1. Criar as tags anotadas `v0.1.0` (`b82f092`) e `v0.2.0` (`bc7cf4e`).
2. Implementar script, testes, CI e `CHANGELOG.md` com as seções de 0.1.0 e 0.2.0.
3. Arquivar as seis changes concluídas e esta; declarar `1.0.0`.
4. `git push --follow-tags`: o CI publica `v1.0.0`.

Rollback: reverter o commit do workflow volta ao deploy sem versão; as tags podem ser apagadas.

## Open Questions

Nenhuma.
