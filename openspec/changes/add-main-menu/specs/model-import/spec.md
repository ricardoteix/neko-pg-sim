## ADDED Requirements

### Requirement: Baixar o modelo aberto
O sistema SHALL permitir baixar o modelo aberto como arquivo `.nkm`, com o mesmo texto que foi importado.

#### Scenario: Baixar e abrir de novo
- **WHEN** o aluno baixa o `.nkm` e o importa de novo
- **THEN** o sistema cria as mesmas tabelas

### Requirement: Compartilhar o modelo por link
O sistema SHALL copiar um link que abre o modelo no simulador e SHALL informar que ele não leva o SQL nem as mudanças nos dados. O modelo MUST ficar depois do `#`, parte do endereço que não é enviada ao servidor.

#### Scenario: Link do exemplo
- **WHEN** o professor copia o link do Marketplace e um aluno o abre
- **THEN** o simulador do aluno abre o Marketplace com os dados da aula e as perguntas

#### Scenario: Link longo
- **WHEN** o link passa de 2.000 caracteres
- **THEN** o sistema copia o link e avisa que alguns aplicativos podem cortá-lo, sugerindo enviar o arquivo `.nkm`

#### Scenario: Cópia bloqueada
- **WHEN** o navegador não permite copiar
- **THEN** o sistema mostra o link selecionado para ser copiado à mão
