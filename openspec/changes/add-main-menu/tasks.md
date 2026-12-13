## 1. Arquivos para baixar

- [x] 1.1 Guardar na sessão a criação separada dos dados, aceitando trabalhos salvos antes
- [x] 1.2 Montar os textos de criação, dados e ambos, com o comentário inicial e o título em uma linha só
- [x] 1.3 Gerar nomes de arquivo a partir do título, com alternativa para título sem letras nem números
- [x] 1.4 Testar no PGlite que o arquivo único e os separados recriam os três exemplos e um modelo com dados fictícios

## 2. Modelo

- [x] 2.1 Baixar o modelo aberto como `.nkm`
- [x] 2.2 Criar o link do simulador, reaproveitando a codificação do link do Neko Model, e testar a volta por `readModelLink`
- [x] 2.3 Copiar o link, com aviso para links longos e alternativa quando a cópia for bloqueada

## 3. Menu

- [x] 3.1 Criar o menu com seções, setas, `Home`, `End`, `Esc`, clique fora e retorno do foco
- [x] 3.2 Mostrar ações indisponíveis com o motivo
- [x] 3.3 Levar "Abrir modelo" e "Baixar SQL" para o menu, mantendo "Restaurar dados" no cabeçalho
- [x] 3.4 Atualizar os textos que citam os botões antigos
- [x] 3.5 Ajustar o visual ao do Neko Model e conferir em janela grande, de notebook e de celular

## 4. Sobre e licença

- [x] 4.1 Acrescentar `LICENSE` com o texto oficial, a linha `Required Notice` e o campo no `package.json`
- [x] 4.2 Listar as licenças das partes de terceiros que vão para o site, com seus avisos
- [x] 4.3 Criar a janela "Sobre", com as versões obtidas no build

## 5. Verificação

- [x] 5.1 Criar testes de ponta a ponta: cada download, link copiado e aberto, teclado, ação indisponível e "Sobre"
- [x] 5.2 Incluir o menu e o "Sobre" na verificação automática de acessibilidade
- [x] 5.3 Atualizar o README com o menu, os arquivos, o link e a licença
- [x] 5.4 Rodar tipos, testes unitários, testes de ponta a ponta e build
