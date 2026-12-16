## Why

Hoje o simulador tem apenas um único campo de edição de SQL para todo o trabalho aberto. Tanto em aulas de DDL (onde o aluno quer separar `01-criacao.sql`, `02-carga.sql` e `03-consultas.sql`) quanto nas listas de exercícios dos exemplos prontos, o aluno precisa apagar consultas anteriores ou amontoar vários comandos no mesmo editor e ficar selecionando trechos com o mouse — diferente de ferramentas como DBeaver e pgAdmin, que permitem manter vários scripts `.sql` abertos sobre o mesmo banco.

## What Changes

- Barra de abas de scripts acima do editor, permitindo manter **até 12 scripts `.sql` abertos** simultaneamente sobre o mesmo banco PostgreSQL (respeitando o limite total de **256 KB** somando os scripts):
  - **Criar (`+`):** abre uma nova aba vazia (`script-2.sql`, `script-3.sql`, …).
  - **Abrir `.sql` do computador:** carrega um ou vários arquivos `.sql` locais como novas abas usando o nome original do arquivo.
  - **Renomear:** duplo clique na aba ou tecla `F2` (garantindo sempre a extensão `.sql`).
  - **Fechar (`×`):** fecha direto quando o script está vazio e pede confirmação quando há código escrito, mantendo sempre pelo menos uma aba aberta.
- Cada aba preserva seu próprio estado no CodeMirror (texto, cursor, seleção, histórico de `Ctrl+Z` e destaque de erro) e **lembra o seu próprio painel `Resultado`** (última tabela, gráfico, erro ou passo a passo executado naquela aba) ao alternar entre abas.
- No menu principal (`☰ → Baixar SQL`):
  - **Meu SQL (`<nome-da-aba>.sql`):** baixa o script da aba ativa usando o nome dela.
  - **Todos os scripts (`.sql`):** baixa um único arquivo reunindo todas as abas abertas na ordem, separadas por cabeçalhos `-- ======== <nome>.sql ========` (ficando indisponível com motivo claro quando só há uma aba ou quando estão vazias).
- Persistência das abas (lista, nomes, textos e aba ativa) no `localStorage`, com migração transparente de trabalhos salvos no formato antigo de editor único.
- **Restaurar dados / Limpar banco** preserva todas as abas de script e limpa os resultados exibidos; **Trocar modelo / Novo banco vazio** pede confirmação avisando que o banco e os scripts abertos serão substituídos.

## Capabilities

### New Capabilities
- `script-tabs`: gerenciar múltiplas abas de scripts `.sql` sobre o mesmo banco (criar, abrir `.sql` local, alternar, renomear e fechar), mantendo estado de edição e resultado próprio por aba.

### Modified Capabilities
- `workspace-persistence`: persistir todas as abas de script e a aba ativa entre visitas (migrando sessões anteriores), baixar a aba ativa com seu nome `.sql` e baixar todos os scripts reunidos em um único `.sql`.

## Impact

- **Código:** armazenamento e migração de scripts em `src/store/session.ts` e formatação de arquivo combinado em `src/store/export.ts`; suporte a múltiplos `EditorState` em `src/ui/editor.ts`; nova barra acessível de abas de script em `src/ui/script-tabs.ts`; coordenação de abas, resultados por aba e downloads no menu em `src/app.ts`; estilos em `src/style.css`.
- **Dados salvos:** nova chave `neko-pg-sim:scripts` no `localStorage`; trabalhos já salvos com `neko-pg-sim:editor` migram automaticamente como `script-1.sql`.
- **Dependências:** nenhuma nova.
