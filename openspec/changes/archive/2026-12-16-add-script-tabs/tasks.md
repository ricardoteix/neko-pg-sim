## 1. Armazenamento, nomes e exportação de scripts

- [x] 1.1 Adicionar em `src/store/session.ts` os tipos e funções `saveScripts()` / `loadScripts()` com limites (`MAX_SCRIPTS = 12`, `MAX_SCRIPTS_BYTES = 256 KB`), normalização/unicidade de nomes `.sql` e migração automática da chave legada `neko-pg-sim:editor`
- [x] 1.2 Adicionar `combineScriptsFile()` em `src/store/export.ts` para reunir todas as abas em um único arquivo `.sql` com cabeçalhos por script
- [x] 1.3 Testar em `tests/unit/export.test.ts` a migração de scripts salvos, normalização/unicidade de nomes `.sql` e montagem do arquivo combinado

## 2. Editor multi-estado e barra acessível de abas de script

- [x] 2.1 Atualizar `src/ui/editor.ts` para manter um `EditorState` independente por aba (preservando `Ctrl+Z`, seleção e erro) e sincronizar o `Compartment` de autocomplete com o `SchemaInfo` vigente ao alternar de aba
- [x] 2.2 Criar `src/ui/script-tabs.ts` e estilos em `src/style.css` com seleção por aba, navegação por setas, criação (`+ Novo`), abertura de arquivos `.sql` locais, renomeação inline (duplo clique, `F2` e botão `✎`) e fechamento (`×`)

## 3. Integração no App: resultados por aba, restauração e downloads no menu

- [x] 3.1 Integrar abas de script e memória de painel `Resultado` por aba em `src/app.ts` (`Executar`, `Passo a passo`, restauração/limpeza do banco e troca de modelo)
- [x] 3.2 Atualizar a seção "Baixar SQL" do menu principal em `src/app.ts` com `Meu SQL (<nome>.sql)` e `Todos os scripts (.sql)`

## 4. Verificação e documentação

- [x] 4.1 Atualizar e criar testes E2E + `axe-core` em `tests/e2e/simulator.spec.ts` cobrindo criar abas, executar no mesmo banco, lembrar resultado por aba, renomear, abrir `.sql` local, fechar aba com/sem texto, persistência ao recarregar e downloads do menu
- [x] 4.2 Atualizar o `README.md` documentando as abas de script e o download de todos os scripts
- [x] 4.3 Executar `npm run typecheck`, `npm test`, `npm run test:e2e` e `npm run build`
