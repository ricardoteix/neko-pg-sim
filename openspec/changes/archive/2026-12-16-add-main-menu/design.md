## Context

O cabeçalho tem três botões: "Abrir modelo", "Restaurar dados" e "Baixar SQL". A sessão guarda `initialSql`, um texto único com a criação das tabelas seguida dos dados, usado em "Restaurar dados". O simulador já abre modelos por `#/open?in=` e já monta o link para o Neko Model.

O menu do Neko Model serve de referência visual: botão ☰ à esquerda, seções com título e itens com ícone. Ele não tem navegação por setas nem devolve o foco ao botão.

O repositório é público e não tem licença. O autor quer permitir uso e evolução, sem uso comercial.

## Goals / Non-Goals

**Goals:**
- Deixar claro qual SQL cada ação baixa.
- Levar a base inicial a outro PostgreSQL sem ajustes.
- Manter ao alcance do aluno o que ele usa quando erra.

**Non-Goals:**
- Baixar o banco com as mudanças do aluno.
- Gerar SQL para MySQL ou SQLite.
- Preferências, temas e idiomas.

## Decisions

### 1. O que fica no menu

```
MODELO       Abrir exemplo ou modelo
             Baixar modelo (.nkm)
             Copiar link do modelo
             Abrir no Neko Model
BAIXAR SQL   Meu SQL (editor)
             Criação + dados iniciais
             Só a criação
             Só os dados iniciais
             Sobre o Neko PG Sim
```

"Restaurar dados" fica no cabeçalho, pois é procurado por quem acabou de errar. O verbo é "Abrir", como no Neko Model, e a janela é a que já existe. O link do Neko Model continua também na aba Diagrama.

### 2. Menu próprio, no padrão ARIA de botão de menu
Um módulo pequeno em `src/ui/`, com `role="menu"`, foco por setas e itens indisponíveis com `aria-disabled`, para que o motivo possa ser lido. Na tela, o motivo aparece como texto abaixo do nome da ação.
**Alternativa:** `<details>`, mais simples, mas sem fechar ao clicar fora nem navegar pelas setas.

### 3. Guardar a criação separada dos dados
A sessão ganha um campo opcional com a criação. Os dados são o que vem depois dela em `initialSql`, que continua igual. Em trabalhos antigos, sem o campo, a criação é gerada de novo a partir do modelo e só é usada se `initialSql` começar exatamente por ela. Caso contrário, os arquivos separados ficam indisponíveis, com o motivo.
**Alternativa:** gerar sempre de novo; uma versão futura da biblioteca do Neko Model poderia produzir um texto diferente do que criou o banco.

### 4. Arquivos SQL com aviso no início
Cada arquivo começa com comentários: nome do modelo, o que contém, que deve ser executado em um banco vazio (ou, nos dados, depois da criação) e que não inclui mudanças. O título entra em uma linha só, sem quebras, para não escapar do comentário. O conteúdo é o mesmo usado para criar o banco no simulador, sem `DROP`, para não apagar nada por engano.

Nomes: `meu-sql.sql`, `<modelo>.sql`, `<modelo>-criacao.sql`, `<modelo>-dados.sql` e `<modelo>.nkm`, com o título em minúsculas, sem acentos nem símbolos.

### 5. Link do modelo
A codificação já usada no link do Neko Model vira uma função comum. O endereço usa a própria página, o que vale para o site publicado e para o servidor local. Um modelo que não seja um exemplo abre com dados fictícios, mesmo que o autor do link tenha começado com tabelas vazias; isso já é assim hoje.

### 6. Licença PolyForm Noncommercial 1.0.0
Foi escrita para software, permite modificar e distribuir e inclui expressamente as instituições de ensino. O texto oficial vai sem alterações em `LICENSE`, com a linha `Required Notice` do autor, e o `package.json` usa `PolyForm-Noncommercial-1.0.0`.

O README e o "Sobre" dizem "código disponível para uso não comercial", e não "open source", termo que pressupõe uso comercial permitido. As partes de terceiros mantêm suas licenças: Neko Model e CodeMirror (MIT), PGlite (Apache 2.0) e fontes (OFL 1.1). Seus avisos ficam em um arquivo servido pelo site.
**Alternativas:** MIT (permite uso comercial); CC BY-NC-SA (exige compartilhar as mudanças, mas a Creative Commons não a recomenda para software).

### 7. Versão em um lugar só
O "Sobre" lê a versão do `package.json` durante o build. A do PostgreSQL é uma constante, e um teste falha se ela deixar de bater com a do PGlite instalado.

## Risks / Trade-offs

- [O aluno entrega o arquivo inicial achando que leva seu trabalho] → O nome da ação e o comentário dizem "iniciais". A exportação do banco atual resolve isso na próxima etapa.
- [Quem usava "Baixar SQL" no cabeçalho não o encontra] → A seção do menu tem o mesmo nome.
- [O PostgreSQL de destino é mais antigo que o do simulador] → A criação usa só recursos comuns; o README informa a versão usada no simulador.
- [Aplicativos de mensagem cortam links longos] → Aviso acima de 2.000 caracteres e opção de enviar o `.nkm`.
- [A licença não obriga a publicar melhorias] → Aceito: o pedido foi permitir evolução, não exigir retorno.

## Migration Plan

Sem migração: o campo novo da sessão é opcional, e trabalhos salvos continuam abrindo. Reverter o commit volta ao cabeçalho anterior. A licença passa a valer para as versões publicadas com ela.

## Open Questions

- Nome do autor na linha `Required Notice`: o plano é usar "Ricardo Teixeira", como nos commits, com o endereço do repositório.
