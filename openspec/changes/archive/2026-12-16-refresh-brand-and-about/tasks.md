## 1. Imagens derivadas da logo

- [x] 1.1 Gerar a partir de `assets/logo_neko_pg_sim.jpeg` (Python/Pillow, script descartável): `public/logo-face.png` (128×128, rosto sobre disco vermelho, fundo transparente) e `public/logo-circle.png` (256×256, círculo completo com máscara circular)
- [x] 1.2 Gerar `public/favicon.ico` (16/32/48) e `public/apple-touch-icon.png` (180×180, fundo `#fcfbf7`) com o rosto, conferindo visualmente cada tamanho
- [x] 1.3 Remover `public/icon.png` e atualizar os links de ícone em `index.html`

## 2. Cabeçalho e tela inicial

- [x] 2.1 Trocar a imagem do cabeçalho em `src/app.ts` por `logo-face.png` (40 px, decorativa)
- [x] 2.2 Colocar o círculo da logo ao lado do título e do texto de abertura em `src/ui/start-dialog.ts`, com estilos em `src/style.css` que não aumentem a altura e ocultem o círculo em telas estreitas

## 3. Janela Sobre

- [x] 3.1 Reescrever `showAbout` em `src/ui/about.ts` no estilo do Neko Model: cabeçalho (rosto, título, subtítulo, `×`), círculo da logo e kaomoji, pílula "Versão X · PostgreSQL Y", descrição, cartão "Destaques", aviso de privacidade, rodapé com links e selo da licença com a explicação de uso não comercial, botão "Fechar"
- [x] 3.2 Estilizar a janela em `src/style.css` (pílula, cartão, rodapé, selo, botão `×`) mantendo o contraste

## 4. Testes e documentação

- [x] 4.1 Atualizar o e2e do Sobre (pílula, destaques, fechar pelo `×`) e adicionar checagem de que `favicon.ico`, `apple-touch-icon.png` e as imagens da logo são servidos
- [x] 4.2 Rodar typecheck, testes unitários e e2e completos, e conferir visualmente cabeçalho, tela inicial e Sobre por captura de tela
