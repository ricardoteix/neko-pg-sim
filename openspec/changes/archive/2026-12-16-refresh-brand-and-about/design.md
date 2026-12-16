## Context

A nova logo é um JPEG de 1887×2152 com fundo quase branco: um círculo (anel azul-marinho, disco vermelho `#ea5648`, gato com SQL → EXPLAIN → RESULT e um banco) e, abaixo, o nome "NEKO PG SIM" e o slogan. O círculo ocupa aproximadamente x 135–1771 e y 37–1692. Hoje `public/icon.png` (96×96) é esse círculo reduzido, usado como favicon e no cabeçalho (36×36). Em 16–32 px os detalhes somem; um recorte do rosto do gato continua legível até 16 px.

O Sobre do Neko Model tem: cabeçalho com ícone, título, subtítulo e `×`; kaomoji centralizado; pílula de versão; descrição centralizada; cartão "Destaques"; rodapé com link do GitHub e selo da licença; botão "Fechar".

## Goals / Non-Goals

**Goals:**
- Ícones nítidos em cada tamanho: rosto para 16–48 px e cabeçalho; círculo completo para 72–128 px.
- Sobre visualmente parente do Neko Model, sem perder o conteúdo obrigatório (versão do PostgreSQL, privacidade, licença não comercial explicada, licenças de terceiros).
- Logo na tela inicial sem aumentar a altura do topo.

**Non-Goals:**
- Desenhar um SVG vetorial do gato.
- Mudar a paleta do app (o vermelho de destaque `#c2371f` continua, por contraste).
- Manifesto PWA.
- Script de geração de ícones no build.

## Decisions

- **Rosto = cabeça isolada sobre disco vermelho chapado.** Recorta-se a região da cabeça (x 615–1200, y 330–886 na escala da prévia, ×1,05 no original); o vermelho em volta é removido por preenchimento a partir das bordas; fica só a parte ligada ao centro do rosto, sem nada à direita de x≈1174 na altura da pata e só a coleira abaixo do queixo. A cabeça vai sobre um disco `#ea5648` com anel `#23476b`. Alternativa (SVG redesenhado) descartada por custo.
- **Geração única com Python/Pillow, arquivos versionados.** O projeto não tem biblioteca de imagens em Node; adicionar `sharp` só para isso não compensa. O script fica fora do repositório (descartável); os PNG/ICO entram em `public/`. Para regerar no futuro, a receita fica neste design.
- **Tamanhos:** `logo-face.png` 128×128 (cabeçalho em 40 px, nítido até 3×), `logo-circle.png` 256×256 (Sobre 96 px e tela inicial 72 px, nítido a 2×), `favicon.ico` com 16/32/48, `apple-touch-icon.png` 180×180 com fundo `#fcfbf7` (o iOS não aceita transparência).
- **`index.html`:** `<link rel="icon" href="./favicon.ico" sizes="any">` e `<link rel="apple-touch-icon" href="./apple-touch-icon.png">`, com caminhos relativos como hoje (o site é publicado em subpasta).
- **Sobre reescrito em `about.ts`, mesma função `showAbout`.** Mantém `<dialog>` modal, `aria-labelledby`, foco inicial no `×` (para a janela abrir mostrando o topo) e Esc. O `×` é um botão com `aria-label="Fechar janela Sobre"`, para não ter o mesmo nome do botão "Fechar". O círculo da logo é decorativo (`alt=""`) porque o título já diz o nome. Os links externos continuam com `target="_blank" rel="noopener"`.
- **Cores do Sobre:** pílula e marcadores com `--accent-soft`/`--accent`; selo da licença com borda neutra, como no NM.
- **Tela inicial:** cabeçalho em grid (`auto 1fr`) com o círculo de 72 px ao lado de `h1` + parágrafo; abaixo de 32rem de largura, o círculo fica oculto.

## Risks / Trade-offs

- [Recorte do rosto com bordas estranhas em algum tamanho] → conferir visualmente os quatro tamanhos antes de versionar.
- [Cache do navegador mantém o favicon antigo] → o nome do arquivo muda (`icon.png` → `favicon.ico`), o que força a busca do novo.
- [Teste de acessibilidade falhar no Sobre por contraste da pílula] → texto da pílula em `--accent` sobre `--accent-soft`, que já passa no axe em outros lugares.
- [Peso dos arquivos] → PNGs pequenos (≤ 60 KB somados), otimizados com `optimize=True`.

## Migration Plan

Sem migração de dados. Rollback: reverter o commit traz de volta o `icon.png`.

## Open Questions

Nenhuma.
