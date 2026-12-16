## Why

O projeto ganhou uma logo própria (`assets/logo_neko_pg_sim.jpeg`), mas o app ainda mostra uma versão reduzida do círculo inteiro em 96 px, que vira uma mancha no cabeçalho e na aba do navegador (16–32 px). A janela Sobre também é um texto corrido, diferente da do Neko Model, o projeto irmão de onde vêm os modelos.

## What Changes

- **Cabeçalho:** troca o ícone pelo rosto do gato sobre o disco vermelho, recortado da nova logo, nítido em 36–40 px.
- **Favicon:** novo `favicon.ico` (16, 32 e 48 px) e `apple-touch-icon.png` (180 px, fundo opaco) com o mesmo rosto; o `public/icon.png` antigo sai.
- **Janela Sobre** no formato da do Neko Model:
  - cabeçalho com o rosto, título "Sobre o Neko PG Sim", subtítulo e botão `×`;
  - destaque com o círculo completo da logo e um kaomoji;
  - pílula com "Versão X · PostgreSQL Y" e descrição centralizada;
  - cartão "Destaques" com os principais recursos;
  - aviso de privacidade, rodapé com GitHub, Neko Model e licenças de terceiros, selo da licença PolyForm Noncommercial com a explicação de que o uso comercial não é permitido;
  - botão "Fechar".
- **Tela inicial:** o círculo da logo ao lado do título e do texto de abertura, sem aumentar a altura; em telas estreitas ele some.
- Os arquivos derivados são gerados uma vez a partir do JPEG e versionados; o JPEG continua em `assets/` como fonte.

## Capabilities

### New Capabilities
- `brand-identity`: logo no cabeçalho, favicon, logo na tela inicial e a apresentação visual da janela Sobre.

### Modified Capabilities
<!-- O conteúdo do Sobre (versão, licença, privacidade, links) continua o mesmo do requisito "Apresentar o projeto" do menu principal; muda só a apresentação, coberta por brand-identity. -->

## Impact

- **Arquivos públicos:** novos `public/logo-face.png`, `public/logo-circle.png`, `public/favicon.ico`, `public/apple-touch-icon.png`; remoção de `public/icon.png`.
- **Código:** `index.html` (links de ícone), `src/app.ts` (imagem do cabeçalho), `src/ui/about.ts` (nova janela Sobre), `src/ui/start-dialog.ts` (logo no topo), `src/style.css`.
- **Testes:** e2e do Sobre e de acessibilidade continuam valendo; novo teste dos ícones.
- Sem novas dependências.
