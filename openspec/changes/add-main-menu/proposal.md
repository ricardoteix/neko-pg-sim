## Why

O aluno não consegue levar as tabelas e os dados do simulador para outro PostgreSQL, e o botão "Baixar SQL" não deixa claro que baixa só o texto do editor. Um menu como o do Neko Model reúne essas ações sem encher o cabeçalho e dá lugar às informações do projeto, que ainda não tem licença.

## What Changes

- Menu principal (☰) à esquerda do cabeçalho, com as seções **Modelo**, **Baixar SQL** e **Sobre**.
- **Modelo:** abrir exemplo ou modelo, baixar o `.nkm`, copiar um link do modelo e abri-lo no Neko Model.
- **Baixar SQL:** meu SQL (editor), criação e dados iniciais, só a criação e só os dados iniciais.
- **Sobre:** versão, propósito, privacidade, licença, repositório e projetos usados.
- Os botões "Abrir modelo" e "Baixar SQL" saem do cabeçalho e passam para o menu. "Restaurar dados" continua no cabeçalho.
- Licença PolyForm Noncommercial 1.0.0: permite usar, modificar e distribuir sem fins comerciais.

Fora desta mudança: baixar o banco como está agora, com as alterações do aluno. O teste com `pg_dump` mostrou que é possível, mas exige cuidados com a sessão aberta, e isso fica para uma proposta própria. Também ficam de fora preferências, temas e outros idiomas.

## Capabilities

### New Capabilities
- `main-menu`: reunir as ações do simulador em um menu acessível e apresentar o projeto.

### Modified Capabilities
- `workspace-persistence`: o download do editor passa para o menu, e as tabelas e os dados iniciais também podem ser baixados.
- `model-import`: o modelo aberto pode ser baixado como `.nkm` ou compartilhado por link.

## Impact

- **Código:** cabeçalho e ações em `src/app.ts`; menu e janela "Sobre" novos em `src/ui/`; textos dos arquivos SQL em `src/store/`; link em `src/model/link.ts`.
- **Dados salvos:** a sessão passa a guardar a criação separada dos dados. Trabalhos já salvos continuam abrindo.
- **Projeto:** novo arquivo `LICENSE`, lista de licenças de terceiros, `package.json` e README.
- **Dependências:** nenhuma nova.
