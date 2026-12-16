# release-versioning Specification

## Purpose
Calcular, registrar e publicar a versão do app a partir das changes do OpenSpec arquivadas.
## Requirements
### Requirement: Subir a versão quando changes são arquivadas
O sistema SHALL calcular, a cada push na `main`, a próxima versão a partir das changes do OpenSpec arquivadas desde a última tag `vX.Y.Z`: major se alguma tiver `**BREAKING**` no `proposal.md`, minor nos outros casos, com uma única versão por push.

#### Scenario: Uma change arquivada
- **WHEN** a última tag é `v1.0.0` e o push arquiva a change `add-dark-mode`, sem `**BREAKING**`
- **THEN** a versão publicada é `v1.1.0`

#### Scenario: Duas changes no mesmo push
- **WHEN** a última tag é `v1.1.0` e o push arquiva duas changes, uma delas com `**BREAKING**`
- **THEN** é publicada só a versão `v2.0.0`

### Requirement: Tratar commits sem change
O sistema SHALL publicar uma versão patch quando não houver change arquivada mas houver commits `fix:`, `perf:` ou `revert:`, e SHALL NOT publicar versão quando houver apenas outros commits, que ficam para a próxima versão.

#### Scenario: Só correções
- **WHEN** desde `v1.1.0` há apenas um commit `fix: show >= as typed`
- **THEN** a versão publicada é `v1.1.1`

#### Scenario: Funcionalidade sem change
- **WHEN** desde `v1.1.0` há apenas um commit `feat:` que não pertence a nenhuma change arquivada
- **THEN** nenhuma versão é publicada, e o commit aparece em "Other Changes" na próxima versão

### Requirement: Respeitar a versão declarada
O sistema SHALL publicar a versão do `package.json` como está quando ela for maior que a última tag e ainda não tiver tag própria.

#### Scenario: Declarar 1.0.0
- **WHEN** a última tag é `v0.2.0` e o `package.json` declara `1.0.0`
- **THEN** a versão publicada é `v1.0.0`, com o CHANGELOG de tudo desde `v0.2.0`

### Requirement: Registrar no CHANGELOG
O sistema SHALL acrescentar ao `CHANGELOG.md` uma seção `## [vX.Y.Z] - AAAA-MM-DD` com "Features" (uma linha por change: o assunto do commit `feat:`/`fix:` que criou a change ou, na falta dele, o nome da change), "Bug Fixes" e "Other Changes".

#### Scenario: Linha de uma change
- **WHEN** a change `add-script-tabs` foi criada no commit `feat: open multiple SQL scripts in tabs`
- **THEN** o CHANGELOG mostra `- open multiple SQL scripts in tabs (`add-script-tabs`)` em "Features"

### Requirement: Publicar com a versão certa
O CI SHALL aplicar a nova versão antes dos testes e do build, e só fazer o commit `chore(release): vX.Y.Z [skip ci]`, a tag, a GitHub Release e o deploy se todos os testes passarem; em pull requests SHALL apenas mostrar a prévia.

#### Scenario: Testes falham
- **WHEN** a versão foi calculada mas um teste falha
- **THEN** nada é commitado, marcado ou publicado

#### Scenario: Sobre mostra a versão publicada
- **WHEN** a versão `v1.1.0` é publicada
- **THEN** o Sobre do site publicado mostra "Versão 1.1.0"

