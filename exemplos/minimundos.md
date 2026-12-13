# Minimundos revisados

Versão ampliada dos textos de [detalhe.md](./detalhe.md). Os trechos em **negrito** foram acrescentados ou alterados.

| Nível | Minimundo | Modelo | O que dá para praticar |
|---|---|---|---|
| 1 | NExT Agenda | [01-next-agenda.nkm](./01-next-agenda.nkm) | `INSERT`, `SELECT`, `WHERE`, `NULL`, primeiro `JOIN` (1:N), primeiro `GROUP BY` |
| 2 | NExT Marketplace | [02-next-marketplace.nkm](./02-next-marketplace.nkm) | N:M, `GROUP BY`, `LEFT JOIN`, autorrelacionamento |
| 3 | NExT Logística | [03-next-logistica.nkm](./03-next-logistica.nkm) | Especialização, 1:1, FK composta, datas com hora |

## 1. NExT Agenda

Uma agenda guarda pessoas. Cada pessoa tem nome, **pode ter um apelido** e uma data de nascimento, **que nem sempre é conhecida**. Ela pode ter vários e-mails e vários telefones. De cada telefone importa o número e o tipo (celular, casa, trabalho). Quero saber também a idade de cada pessoa, **calculada a partir da data de nascimento**.

**Decisões do modelo**

- E-mails e telefones são multivalorados, por isso viram tabelas.
- A idade muda sozinha com o tempo, por isso não é coluna de `pessoa`. Ela aparece na view `vw_pessoa_idade`.
- Apelido e data de nascimento aceitam `NULL`. Sem a data, a idade também é `NULL`.

**Perguntas para responder com SQL**

1. Quais pessoas não têm apelido?
2. Quais são os celulares de cada pessoa?
3. Quem não tem nenhum e-mail cadastrado?
4. Quantos telefones há de cada tipo? Use GROUP BY e veja o resultado como gráfico.

## 2. NExT Marketplace

O NExT Marketplace é uma loja organizada em departamentos (Vendas, Logística, Tecnologia e Marketing). Cada colaborador trabalha em um departamento e exerce uma função, e guardamos seu nome, e-mail, data de admissão e salário. **Um colaborador pode ter um supervisor, que também é colaborador.** Um colaborador pode ter várias formações, e uma mesma formação pode ser de vários colaboradores, com o ano de conclusão registrado em cada caso. **Cada formação tem nome e nível (técnico, graduação, especialização).** Ele também pode ter dependentes, dos quais guardamos nome, data de nascimento e parentesco.

A loja vende produtos, com nome, preço e estoque, e cada produto pertence a uma categoria. **Os clientes têm nome, e-mail e, se informarem, cidade. Eles fazem pedidos, e cada pedido tem data, status (aberto, pago, enviado, cancelado) e um ou mais produtos. De cada produto do pedido guardamos a quantidade e o preço cobrado no dia. Um pedido pode ser atendido por um colaborador ou feito direto pelo site, sem vendedor.**

O tempo de casa **e o total do pedido** não são armazenados, pois são calculados.

**Decisões do modelo**

- A loja é uma só, por isso não vira tabela.
- `colaborador_formacao` e `item_pedido` são tabelas associativas (N:M) com atributos próprios.
- `dependente` é entidade fraca: o número do dependente só identifica alguém junto com o colaborador.
- `preco_unitario` não é repetição de `produto.preco`: ele preserva o valor da venda quando o preço muda.
- Todo pedido deveria ter ao menos um item, como mostra o `(1,n)`. O banco não garante isso só com FK.

**Perguntas para responder com SQL**

1. Quantos colaboradores há em cada departamento?
2. Qual é o nome de cada colaborador e o do seu supervisor, incluindo quem não tem?
3. Quais produtos nunca foram vendidos?
4. Quanto cada categoria faturou, sem contar pedidos cancelados?
5. Quanto a loja faturou em cada mês, sem contar pedidos cancelados? Para obter o mês, use date_trunc('month', data_pedido)::date e veja o resultado como gráfico.

## 3. NExT Logística

A NExT Logística conta com colaboradores que podem ser coordenadores de operação **ou** entregadores. **De todos guardamos nome, CPF, e-mail e telefone; do coordenador, também o turno; do entregador, também a CNH.** Cada entregador deve ter um veículo de entrega (moto, carro ou caminhão), **de uso exclusivo e identificado pela placa. Pode haver veículos sem entregador.** Os veículos devem ser brancos e usar o adesivo da empresa, **e a cor e a presença do adesivo são registradas na vistoria.**

**Cada rota tem uma data, uma região e uma quantidade prevista de pacotes, é percorrida por um entregador e acompanhada por um coordenador.** Cada pacote **tem código de rastreio, peso e endereço de entrega**, é enviado por uma loja parceira e pertence a um cliente. **Na rota, cada pacote tem uma ordem de parada e um status (pendente, entregue, falhou). Se a entrega falhar, o pacote pode entrar na rota de outro dia.**

Os coordenadores acompanham as entregas por e-mail e podem ligar para o entregador para resolver problemas. **Cada problema (ex.: endereço inexistente) é registrado como uma ocorrência da entrega, com data e hora de abertura e de solução.**

**Decisões do modelo**

- Na especialização, `coordenador` e `entregador` usam a mesma chave de `colaborador`.
- `id_veiculo` é obrigatório e único em `entregador`. É isso que torna a relação 1:1.
- `entrega` liga pacotes e rotas (N:M), o que permite novas tentativas.
- `ocorrencia` aponta para `entrega` com uma FK composta (`id_rota`, `id_pacote`).

**Regras que o modelo não garante sozinho**

- Um colaborador não deve ser coordenador e entregador ao mesmo tempo.
- O veículo deve ser branco e ter adesivo.
- O número de pacotes da rota deve bater com a quantidade prevista.

**Perguntas para responder com SQL**

1. Quais veículos estão fora do padrão e quem os usa?
2. Quais pacotes precisaram de mais de uma tentativa?
3. Em cada rota, quantos pacotes foram entregues em relação ao previsto?
4. Quais ocorrências ainda não foram resolvidas, e qual é o telefone do entregador?
5. Quantas entregas há em cada situação (pendente, entregue, falhou)? Veja o resultado como gráfico.
