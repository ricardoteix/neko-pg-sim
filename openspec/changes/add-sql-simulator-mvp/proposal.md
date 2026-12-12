## Why

O Neko Model leva o aluno do modelo conceitual ao SQL, mas para ali: ele não tem onde executar o `CREATE TABLE` gerado nem praticar `INSERT`, `SELECT`, `UPDATE` e `DELETE`. Instalar um banco de dados é uma barreira grande para quem está começando, e as mensagens de erro em inglês dificultam ainda mais.

## What Changes

- Novo site estático, em português, que executa SQL em um Postgres dentro do navegador, sem servidor, login ou instalação.
- Abertura de modelos do Neko Model por exemplo pronto, arquivo `.nkm`, texto colado ou link. Modelos conceituais são convertidos para lógico automaticamente.
- Três exemplos prontos (Agenda, Marketplace e Logística), com minimundo, perguntas de prática e dados escritos à mão.
- Geração de dados fictícios para modelos que chegam vazios, sempre iguais para o mesmo modelo.
- Editor SQL com resultados em grade, limite de tempo e aviso antes de `UPDATE` ou `DELETE` sem `WHERE`.
- Erros explicados em português, com a mensagem original do Postgres disponível.
- Visualização somente leitura das tabelas e do diagrama, com destaque das linhas alteradas.
- Trabalho salvo no navegador, com opção de restaurar os dados iniciais.

Fora deste MVP: CSV/XLSX, correção automática de exercícios, edição pela grade, contas, compartilhamento de bancos e interface em inglês. O botão "Praticar SQL" no Neko Model será uma mudança separada, naquele repositório.

## Capabilities

### New Capabilities
- `model-import`: abrir modelos do Neko Model e criar o banco a partir deles.
- `sample-data`: popular o banco com dados dos exemplos ou dados fictícios.
- `sql-execution`: escrever e executar SQL com segurança para iniciantes.
- `didactic-errors`: explicar erros do banco em português simples.
- `data-viewer`: ver tabelas, diagrama e efeitos de cada comando.
- `workspace-persistence`: manter o trabalho no navegador e restaurá-lo.

### Modified Capabilities

Nenhuma.

## Impact

- **Código:** projeto novo neste repositório. Os arquivos de `exemplos/` passam a ser conteúdo do site.
- **Dependências:** PGlite (Postgres em WASM), CodeMirror, Vite, Vitest, Playwright e uma cópia com versão fixa da biblioteca `neko-model.mjs`.
- **Publicação:** GitHub Pages, na mesma origem do Neko Model (`ricardoteix.github.io`).
- **Neko Model:** nenhuma alteração necessária neste MVP.
- **Download inicial:** cerca de 5,4 MB comprimidos só do PGlite.
