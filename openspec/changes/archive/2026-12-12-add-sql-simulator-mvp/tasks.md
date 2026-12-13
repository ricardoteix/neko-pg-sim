## 1. Base e riscos técnicos

- [x] 1.1 Criar o projeto com Vite, TypeScript, Vitest e Playwright, com `base: "./"` e a estrutura de pastas do design
- [x] 1.2 Copiar a biblioteca do Neko Model v1.13.0 para `vendor/`, com tipos, licença, versão, hash e um script de atualização
- [x] 1.3 Provar em um navegador que o PGlite em Web Worker grava em `idb://` e mantém os dados após recarregar
- [x] 1.4 Provar que encerrar o worker durante uma consulta infinita e durante uma gravação permite reabrir o banco; se falhar, rever as decisões 3 e 4 do design antes de seguir
- [x] 1.5 Criar o teste de contrato que gera o DDL dos três exemplos, executa no PGlite e confere tabelas, FKs e views

## 2. Motor e armazenamento

- [x] 2.1 Implementar o worker e o cliente com `open`, `exec`, `reset` e `terminate`
- [x] 2.2 Implementar o tempo limite de 10 segundos e a interrupção manual, com reabertura do banco
- [x] 2.3 Salvar modelo, dados iniciais e texto do editor com o prefixo `neko-pg-sim`
- [x] 2.4 Implementar o modo em memória com aviso e a recuperação de um banco que não abre
- [x] 2.5 Bloquear a segunda aba com Web Locks

## 3. Importação de modelos

- [x] 3.1 Implementar a conversão DSL → modelo lógico → DDL PostgreSQL, incluindo modelos conceituais e o aviso de dialeto
- [x] 3.2 Validar tamanho, sintaxe, modelo sem tabelas, FK cíclica, FK sem destino e tipo desconhecido, com testes
- [x] 3.3 Criar o novo banco à parte e só trocar o atual quando tudo der certo
- [x] 3.4 Implementar a rota `#/open?in=` com testes de Base64, Base64URL, acentos e links danificados
- [x] 3.5 Implementar a confirmação antes de substituir o trabalho

## 4. Dados

- [x] 4.1 Escrever `.seed.sql` para a Agenda e testar que suas perguntas têm resultado
- [x] 4.2 Escrever `.seed.sql` para o Marketplace e testar que suas perguntas têm resultado
- [x] 4.3 Escrever `.seed.sql` para a Logística e testar que suas perguntas têm resultado
- [x] 4.4 Implementar a semente determinística e as regras por nome e por tipo de coluna
- [x] 4.5 Implementar a geração por dependência: FKs simples, compostas, 1:1, autorreferência, `UNIQUE`, `NULL` e pais sem filhos
- [x] 4.6 Ajustar sequências `SERIAL` e tratar tabelas que não podem ser geradas
- [x] 4.7 Testar o gerador no PGlite com os três modelos e com casos de cada restrição, conferindo que os dados se repetem

## 5. Execução de SQL

- [x] 5.1 Implementar o separador de comandos e a detecção de `UPDATE`/`DELETE` sem `WHERE`, com testes de comentários, textos e `$$`
- [x] 5.2 Montar o editor com destaque de sintaxe, sugestões do esquema, `Ctrl+Enter` e execução da seleção
- [x] 5.3 Montar a grade de resultados com nomes repetidos, `NULL`, limite de 500 linhas e contagem de linhas afetadas
- [x] 5.4 Implementar a confirmação de comando sem `WHERE` e o aviso de que nada foi alterado em caso de erro
- [x] 5.5 Indicar a transação aberta ou com erro, com ações de `COMMIT` e `ROLLBACK`

## 6. Erros didáticos

- [x] 6.1 Implementar o tradutor por SQLSTATE e as explicações dos erros listados na spec
- [x] 6.2 Implementar sugestões de nomes parecidos e a dica sobre aspas simples
- [x] 6.3 Destacar a posição do erro no editor, inclusive ao executar uma seleção
- [x] 6.4 Testar cada tradução com erros reais produzidos no PGlite

## 7. Visualização

- [x] 7.1 Montar a lista de tabelas, views e colunas a partir do catálogo do banco
- [x] 7.2 Montar a visualização de dados somente leitura com o `SELECT` equivalente
- [x] 7.3 Implementar a comparação antes/depois e o destaque de linhas inseridas, alteradas e excluídas
- [x] 7.4 Mostrar o diagrama por `<img>`, com o aviso de que reflete o modelo importado
- [x] 7.5 Testar que HTML e scripts em dados e modelos aparecem apenas como texto

## 8. Experiência do aluno

- [x] 8.1 Criar a tela inicial com os exemplos por nível, importação de arquivo e texto colado
- [x] 8.2 Mostrar minimundo e perguntas ao lado do editor, a partir de `exemplos/minimundos.md`
- [x] 8.3 Implementar "Restaurar dados" e "Baixar SQL"
- [x] 8.4 Mostrar o progresso do carregamento inicial
- [x] 8.5 Revisar uso por teclado, contraste e telas pequenas

## 9. Verificação e publicação

- [x] 9.1 Criar testes de ponta a ponta: abrir exemplo, consultar, errar, alterar, recarregar, restaurar e abrir link
- [x] 9.2 Conferir que nenhuma requisição leva dados do aluno
- [x] 9.3 Escrever o README com uso, formato do link e atualização da biblioteca do Neko Model
- [x] 9.4 Criar o workflow de testes e publicação no GitHub Pages
- [x] 9.5 Com a aprovação do responsável pelo projeto, criar o repositório remoto, publicar e testar o site no ar
