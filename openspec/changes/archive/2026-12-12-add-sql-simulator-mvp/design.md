## Context

O público são alunos bem iniciantes. O Neko Model já publica uma biblioteca ESM que roda no navegador, com `parseLogicalDSL`, `convertConceptualToLogical`, `generateSQL` e `render`. Este repositório ainda não tem código, apenas os três modelos e os textos em `exemplos/`.

Testes descartáveis feitos antes desta proposta, em Node e Python (PGlite 0.6.3, DuckDB 2.0.1 e biblioteca do Neko Model v1.13.0):

| Observação | Consequência |
|---|---|
| Os três exemplos criam todas as tabelas, FKs e views no PGlite | O fluxo modelo → DDL → banco funciona |
| DuckDB recusa `SERIAL`, `JSONB` e `ON DELETE CASCADE`, e não limita `VARCHAR(n)` | DuckDB descartado para CRUD |
| Um lote com erro no segundo comando não aplica o primeiro | A execução é tudo ou nada, salvo transação explícita |
| Erros trazem `code` e, quando aplicável, `position`, `detail`, `table`, `column` e `constraint` | Dá para traduzir pelo código, sem interpretar a frase em inglês |
| FKs cíclicas (A → B → A) falham no DDL do Neko Model | Precisa de mensagem própria |
| Exportar um banco pequeno gerou 4,4 MB e levou cerca de 2 s | Não serve para salvar a cada comando |

Ainda não foi testado no navegador: persistência em IndexedDB e interrupção de consultas. Essas provas estão entre as primeiras tarefas.

## Goals / Non-Goals

**Goals:**
- O aluno abre um exemplo e executa o primeiro `SELECT` sem configurar nada.
- O comportamento é o de um Postgres real.
- Nenhum dado do aluno sai do navegador.
- Uma versão nova do Neko Model não quebra o simulador.

**Non-Goals:**
- Simular MySQL ou SQLite.
- Backend, contas ou compartilhamento.
- CSV/XLSX, correção de exercícios e edição pela grade.
- Corrigir no simulador as limitações da DSL (por exemplo, a falta de `CHECK`).

## Decisions

### 1. PGlite como motor
É o Postgres compilado para WASM, então FKs, tipos, transações e erros são os reais.
**Alternativas:** DuckDB (falhas acima); SQLite WASM (tipagem permissiva, que esconde erros do iniciante).

### 2. Site estático com Vite e TypeScript, sem framework
Segue o Neko Model e facilita manter os dois projetos. O editor é o CodeMirror 6, também já usado lá. Os módulos ficam separados por responsabilidade, para não repetir um `app.ts` de milhares de linhas:

```
src/
  engine/    worker do PGlite e cliente com tempo limite
  model/     DSL ─▶ lógico ─▶ DDL
  seed/      dados dos exemplos e gerador
  errors/    tradução por código do Postgres
  sql/       separação de comandos e avisos
  store/     sessão, IndexedDB e localStorage
  ui/        editor, grade, tabelas, diagrama
vendor/neko-model/<versão>/
exemplos/    .nkm, .seed.sql e .md
```

### 3. PGlite em um Web Worker próprio
Uma consulta infinita travaria a página. Com o worker, o tempo limite e o botão "Interromper" encerram o processo e reabrem o banco salvo. O cliente expõe `open`, `exec`, `reset` e `terminate`.
**Alternativa:** `PGliteWorker`, voltado a compartilhar um banco entre abas, o que não é necessário aqui.

### 4. Persistência direta em IndexedDB
O banco usa `idb://`. A DSL, os dados iniciais e o texto do editor ficam guardados à parte. Se o banco não reabrir, ele é recriado a partir desses dados iniciais.
**Alternativas:** exportar a cada comando (lento); repetir o histórico de comandos (`now()` e `random()` mudariam o resultado).

Cada importação cria um banco com nome novo. A sessão só passa a apontar para ele depois que tudo der certo, e então o anterior é apagado.

Um Web Lock garante que só uma aba use o banco; uma segunda aba recebe um aviso e não o abre. Todas as chaves usam o prefixo `neko-pg-sim`, porque a origem é compartilhada com o Neko Model.

### 5. Biblioteca do Neko Model com versão fixa
Cópia da v1.13.0 em `vendor/`, com versão e hash registrados. Atualizar é um ato deliberado, coberto por testes que executam os exemplos no PGlite.
**Alternativa:** importar do site ao vivo, o que permitiria a uma release quebrar uma aula em andamento.

### 6. DDL sempre em PostgreSQL
`generateSQL` recebe `dialect: "postgresql"`, seja qual for o dialeto do modelo. Se o modelo declarar outro, a tela avisa.

Os nomes ficam no banco como estão no modelo. O Neko Model gera `CREATE TABLE Colaborador`, que o Postgres guardaria como `colaborador`; o simulador acrescenta as aspas duplas nas tabelas, nas views e nos dados dos exemplos. Com isso, consultas a nomes com maiúsculas também precisam de aspas. O editor as sugere, e o erro explica quando faltam.
Os exemplos usam nomes em minúsculas (`colaborador`, `item_pedido`), que funcionam com e sem aspas: quem está começando não precisa pensar nelas.
**Alternativa:** guardar os nomes em minúsculas e mostrar a grafia do modelo na tela. Foi descartada porque `"Colaborador"` aparecia na lista e não existia no banco.

### 7. Dados fictícios determinísticos
Um gerador pseudoaleatório usa como semente um hash das tabelas, colunas e FKs, ignorando posições e cores. As datas partem de uma data base fixa. As tabelas são preenchidas dos pais para os filhos, e a regra de cada coluna vem do nome e, na falta dele, do tipo. Sequências `SERIAL` são ajustadas com `setval`. Se uma tabela falhar, ela e suas dependentes obrigatórias ficam vazias, com aviso, e as demais seguem.

Os três exemplos usam arquivos `.seed.sql` escritos à mão, pois o gerador não tem como conhecer valores como `status = 'falhou'`.

### 8. Erros traduzidos pelo SQLSTATE
Cada código conhecido tem uma função que recebe o erro, o SQL e o esquema e devolve título, explicação e dica. Códigos desconhecidos mostram uma explicação genérica. A mensagem original está sempre disponível.

### 9. Análise de SQL leve
Um tokenizador que reconhece textos, comentários, identificadores entre aspas e `$$` separa os comandos e detecta `UPDATE`/`DELETE` sem `WHERE`. É uma ajuda, não uma barreira de segurança, por isso um parser completo do Postgres não compensa o peso.

### 10. Linhas alteradas por comparação
Antes e depois de uma escrita, as tabelas com até 1.000 linhas são lidas e comparadas pela PK. Isso cobre inserções, alterações, exclusões e efeitos em cascata. Acima do limite, ou sem PK, mostra-se apenas a contagem. Alterar a própria PK aparece como uma exclusão e uma inserção.

### 11. Conteúdo importado não é confiável
Um link pode trazer qualquer DSL. Por isso:
- dados, nomes e erros entram na página como texto, nunca como HTML;
- o SVG do diagrama é exibido por `<img>`, onde scripts não executam;
- a entrada é limitada a 256 KB;
- abrir um link nunca substitui o trabalho atual sem confirmação.

O SQL de uma view importada roda só no banco local do aluno, sem credenciais nem dados de terceiros.

## Risks / Trade-offs

- [5,4 MB pesam em internet lenta ou no laboratório] → indicar o progresso e aproveitar o cache do navegador.
- [Encerrar o worker durante uma gravação pode corromper o banco] → testar no início; se não reabrir, oferecer a restauração e manter o texto do editor.
- [O navegador pode apagar o IndexedDB ou negá-lo em modo privado] → usar o banco em memória com aviso e permitir baixar o SQL escrito.
- [Dados fictícios podem parecer estranhos em colunas incomuns] → usar a regra do tipo e permitir começar com tabelas vazias.
- [Modelos com FK cíclica não abrem, e eles são plausíveis em aula: departamento tem gerente, colaborador tem departamento] → explicar quais tabelas formam o ciclo; a correção definitiva cabe ao gerador do Neko Model.
- [A tradução pode simplificar demais] → manter a mensagem original a um clique.

## Migration Plan

Projeto novo, sem migração. A publicação é feita por GitHub Actions no GitHub Pages, e voltar atrás significa republicar o commit anterior. A pasta ainda não é um repositório git; criar o repositório remoto depende da aprovação do responsável pelo projeto.

## Open Questions

- A quantidade de pacotes na Logística é mesmo uma previsão por rota? Afeta só o exemplo e seus dados.
- Dez linhas por tabela são suficientes para os dados fictícios? Ajustar após uso em aula.
