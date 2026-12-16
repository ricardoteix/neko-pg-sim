# Neko PG Sim

Simulador de SQL no navegador para quem está começando. Abre modelos do [Neko Model](https://github.com/ricardoteix/neko-model), cria as tabelas, preenche com dados e executa SQL em um PostgreSQL de verdade, sem instalar nada.

- **Três exemplos de aula** (Agenda, Marketplace e Logística), com minimundo, perguntas e dados.
- **Banco vazio do zero**, com o nome que você escolher, para escrever seus próprios `CREATE TABLE` e `CREATE VIEW` e ver o diagrama lógico ganhar forma a cada comando.
- **Vários scripts `.sql` abertos**, como no DBeaver ou pgAdmin: crie abas, carregue arquivos `.sql` do computador, renomeie e alterne entre elas mantendo o resultado de cada aba.
- **Modelos do Neko Model**, lógicos ou conceituais, por arquivo `.nkm`, texto colado ou link.
- **Dados fictícios** iguais para toda a turma: o mesmo modelo sempre gera as mesmas linhas.
- **Erros explicados em português**, com o trecho marcado no editor.
- **Antes e depois**: cada comando mostra as linhas inseridas, alteradas e excluídas.
- **Passo a passo do `SELECT`**: compara a ordem escrita (`5 · 1 · 2 · 3 · 4 · 6 · 7`) com as 7 etapas de avaliação do banco (`1º FROM` ao `7º LIMIT`), mostrando quantas linhas ou grupos sobram e uma prévia dos dados em cada passo.
- **Resultado como gráfico**: número em destaque, barras, linha ou pizza, com o tipo sugerido pelas colunas do `SELECT`.

Modelos, SQL e dados ficam no navegador do aluno. Nada é enviado a servidores.

## Menu

O botão ☰ reúne o que não faz parte de cada consulta:

| Ação | O que faz |
|---|---|
| Abrir exemplo ou modelo | troca o modelo, depois de confirmar |
| Novo banco vazio | cria um banco PostgreSQL sem tabelas, com o nome escolhido, depois de confirmar |
| Renomear banco | muda o nome do banco criado do zero (nos modelos, o nome vem do próprio modelo) |
| Baixar modelo (.nkm) | o código do modelo aberto (ou gerado das tabelas criadas do zero) |
| Copiar link do modelo | um endereço que abre o mesmo modelo no simulador |
| Abrir no Neko Model | mostra o modelo no Neko Model, em outra aba |
| Meu SQL (`<aba>.sql`) | o texto da aba de script ativa, com o nome dela |
| Todos os scripts (`.sql`) | todas as abas abertas reunidas em um único arquivo `.sql` |
| Criação + dados iniciais | as tabelas e os dados de quando o modelo foi aberto |
| Só a criação / Só os dados iniciais | o mesmo, em arquivos separados |

Os arquivos de criação e de dados iniciais **não incluem as mudanças** feitas pelo aluno. Eles servem para outro PostgreSQL: execute em um banco vazio, com a criação antes dos dados. O simulador usa o PostgreSQL 19.

## Abrir um modelo por link

O jeito mais simples é usar **☰ → Copiar link do modelo**. O formato é:

```
https://ricardoteix.github.io/neko-pg-sim/#/open?in=<modelo em Base64URL>
```

O valor é o código do modelo em UTF-8, codificado em Base64 ou Base64URL. Para gerar um link com Node.js:

```bash
node -e 'console.log("#/open?in=" + require("fs").readFileSync("modelo.nkm").toString("base64url"))'
```

O link leva só o modelo. Modelos que não são dos exemplos abrem com dados fictícios. Links longos podem ser cortados por aplicativos de mensagem: nesse caso, envie o arquivo `.nkm`. Se o aluno já tiver um trabalho salvo, o simulador pergunta antes de trocar.

## Nomes de tabelas e colunas

O banco usa os nomes exatamente como estão no modelo. No PostgreSQL, nomes com maiúsculas, acentos ou espaços precisam de aspas duplas:

```sql
SELECT nome FROM "Colaborador" WHERE nome = 'Ana';
```

Nomes só com minúsculas, números e `_`, como `item_pedido`, funcionam sem aspas. Por isso os exemplos são assim, e é o que recomendamos para as aulas. O SQL exportado pelo Neko Model não usa aspas em nomes como `Colaborador`, por isso cria a tabela `colaborador`.

## Gráficos

Todo `SELECT` com linhas pode ser visto como tabela ou gráfico. A sugestão depende das colunas:

| Resultado | Gráfico |
|---|---|
| Uma linha com um número | Número em destaque |
| Um rótulo e um número | Barras, com pizza como opção até 6 partes |
| Uma data e um número | Linha |
| Um rótulo e 2 ou 3 números parecidos | Barras agrupadas |

O gráfico não soma nem junta linhas. Se um rótulo se repete, o simulador explica que falta um `GROUP BY`. Colunas com nome de PK ou FK, e as de ano, mês ou dia, servem só de rótulo.

## Limites

| Item | Limite |
|---|---|
| Tamanho do modelo | 256 KB |
| Tempo de cada execução | 10 segundos |
| Linhas mostradas por resultado | 500 |
| Gráfico de barras | 30 linhas |
| Tabelas com destaque de mudanças | até 1.000 linhas e com chave primária |

- O SQL é sempre PostgreSQL, mesmo que o modelo indique MySQL ou SQLite.
- Modelos em que as tabelas dependem umas das outras em círculo ainda não abrem.
- Só uma aba pode usar o simulador por vez.

## Desenvolvimento

Requer Node.js 24.

```bash
npm install
npm run dev        # servidor local
npm test           # testes de lógica, executados em um PostgreSQL real (PGlite)
npx playwright install chromium
npm run test:e2e   # testes no navegador, sobre o build de produção
npm run build      # gera dist/
```

| Pasta | Conteúdo |
|---|---|
| `src/engine` | PostgreSQL em um worker, com tempo limite |
| `src/model` | do modelo do Neko Model ao SQL das tabelas |
| `src/seed` | geração de dados fictícios |
| `src/errors` | explicação dos erros pelo código do PostgreSQL |
| `src/sql` | separação de comandos, aviso de `UPDATE`/`DELETE` sem `WHERE` e passo a passo das 7 etapas do `SELECT` |
| `src/store` | trabalho salvo no navegador |
| `src/chart` | escolha e desenho dos gráficos |
| `src/ui` | interface |
| `exemplos` | modelos, dados e textos das aulas, usados pelo site |

### Alterar um exemplo

Edite os arquivos em `exemplos/`. O texto e as perguntas vêm de `minimundos.md`. Ao mudar uma pergunta, atualize a resposta em `tests/unit/examples.test.ts`: o teste confere se os dados dão resultado a cada uma e se a última rende gráfico.

### Atualizar a biblioteca do Neko Model

O simulador usa uma cópia com versão fixa, em `vendor/neko-model`. Com o repositório do Neko Model ao lado e a biblioteca compilada (`npm run build:lib`):

```bash
npm run update:neko-model -- ../neko-model 1.14.0
```

Depois, ajuste o caminho em `src/model/neko.ts`, apague a pasta da versão antiga e rode `npm test`.

### Publicação

Cada envio à branch `main` roda os testes e publica no GitHub Pages. No repositório, escolha **Settings → Pages → Source: GitHub Actions**.

### Versões

A versão sobe quando uma change do OpenSpec é arquivada (`/opsx:archive`) e enviada à `main`. O CI calcula a versão antes do build, para o Sobre já mostrá-la, e, se os testes passarem, faz o commit `chore(release): vX.Y.Z [skip ci]`, a tag, a GitHub Release e a entrada no [`CHANGELOG.md`](CHANGELOG.md).

| Desde a última tag | Versão |
|---|---|
| change arquivada com `**BREAKING**` no `proposal.md` | major |
| change arquivada | minor |
| nenhuma change, mas commits `fix:`, `perf:` ou `revert:` | patch |
| nenhuma change, só `feat:` e outros | nenhuma: os commits entram na próxima versão |

Várias changes no mesmo envio geram uma só versão. Uma versão maior que a última tag escrita à mão no `package.json` é publicada como está. Para ver a próxima versão sem alterar nada:

```bash
node scripts/bump-version.mjs
```

Depois de cada release, rode `git pull` antes do próximo commit. Tags criadas à mão vão junto com `git push --follow-tags`.

## Licença

Código disponível para **uso não comercial**, sob a [PolyForm Noncommercial 1.0.0](LICENSE). Você pode usar, modificar e distribuir, inclusive em instituições de ensino. Para uso comercial, fale com o autor.

As partes de terceiros mantêm as próprias licenças: Neko Model e CodeMirror (MIT), PGlite (Apache 2.0) e as fontes (OFL 1.1). O build reúne os textos em `licencas.txt`.
