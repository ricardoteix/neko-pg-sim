-- Marketing ainda não tem ninguém; Otávio não tem supervisor.
INSERT INTO departamento (id_departamento, nome) VALUES
  (1, 'Vendas'), (2, 'Logística'), (3, 'Tecnologia'), (4, 'Marketing');

INSERT INTO funcao (id_funcao, nome) VALUES
  (1, 'Gerente'), (2, 'Vendedor'), (3, 'Analista'), (4, 'Assistente');

INSERT INTO colaborador (id_colaborador, nome, email, data_admissao, salario, id_departamento, id_funcao, id_supervisor) VALUES
  (1, 'Otávio Reis', 'otavio.reis@exemplo.com', '2015-02-02', 9800.00, 1, 1, NULL),
  (2, 'Paula Castro', 'paula.castro@exemplo.com', '2018-06-11', 4200.00, 1, 2, 1),
  (3, 'Rafael Pinto', 'rafael.pinto@exemplo.com', '2021-09-01', 3900.00, 1, 2, 1),
  (4, 'Sofia Alves', 'sofia.alves@exemplo.com', '2016-04-18', 8700.00, 2, 1, 1),
  (5, 'Tiago Moura', 'tiago.moura@exemplo.com', '2022-01-10', 2800.00, 2, 4, 4),
  (6, 'Úrsula Freitas', 'ursula.freitas@exemplo.com', '2017-10-23', 9100.00, 3, 1, 1),
  (7, 'Vítor Campos', 'vitor.campos@exemplo.com', '2020-03-16', 6100.00, 3, 3, 6),
  (8, 'Yasmin Prado', 'yasmin.prado@exemplo.com', '2023-07-03', 5600.00, 3, 3, 6);

INSERT INTO formacao (id_formacao, nome, nivel) VALUES
  (1, 'Administração', 'graduação'),
  (2, 'Logística', 'técnico'),
  (3, 'Análise e Desenvolvimento de Sistemas', 'graduação'),
  (4, 'Banco de Dados', 'especialização'),
  (5, 'Gestão de Pessoas', 'especialização');

INSERT INTO colaborador_formacao (id_colaborador, id_formacao, ano_conclusao) VALUES
  (1, 1, 2008), (1, 5, 2012), (2, 1, 2016), (4, 2, 2010), (4, 1, 2014),
  (6, 3, 2011), (6, 4, 2015), (7, 3, 2019), (8, 3, 2022);

INSERT INTO dependente (id_colaborador, num_dependente, nome, data_nascimento, parentesco) VALUES
  (1, 1, 'Lucas Reis', '2010-05-09', 'filho'),
  (1, 2, 'Marina Reis', '2013-08-27', 'filha'),
  (4, 1, 'Pedro Alves', '2016-01-30', 'filho'),
  (7, 1, 'Helena Campos', '1990-12-12', 'cônjuge');

INSERT INTO cliente (id_cliente, nome, email, cidade) VALUES
  (1, 'Gabriel Teles', 'gabriel.teles@exemplo.com', 'Recife'),
  (2, 'Heloísa Braga', 'heloisa.braga@exemplo.com', 'Olinda'),
  (3, 'Igor Sales', 'igor.sales@exemplo.com', NULL),
  (4, 'Júlia Ramos', 'julia.ramos@exemplo.com', 'Recife'),
  (5, 'Kauê Duarte', 'kaue.duarte@exemplo.com', 'Caruaru');

INSERT INTO categoria (id_categoria, nome) VALUES
  (1, 'Informática'), (2, 'Casa'), (3, 'Livros'), (4, 'Brinquedos');

INSERT INTO produto (id_produto, nome, preco, estoque, id_categoria) VALUES
  (1, 'Teclado sem fio', 129.90, 35, 1),
  (2, 'Mouse óptico', 59.90, 80, 1),
  (3, 'Monitor 24 polegadas', 899.00, 12, 1),
  (4, 'Luminária de mesa', 89.50, 20, 2),
  (5, 'Jogo de panelas', 349.00, 0, 2),
  (6, 'Introdução a SQL', 74.90, 50, 3),
  (7, 'Quebra-cabeça 500 peças', 45.00, 18, 4);

-- Pedidos 3 e 5 foram feitos pelo site. Kauê ainda não comprou.
INSERT INTO pedido (id_pedido, data_pedido, status, id_cliente, id_colaborador) VALUES
  (1, '2026-03-02', 'enviado', 1, 2),
  (2, '2026-03-05', 'pago', 2, 2),
  (3, '2026-03-09', 'enviado', 1, NULL),
  (4, '2026-04-14', 'cancelado', 3, 3),
  (5, '2026-04-20', 'aberto', 4, NULL),
  (6, '2026-05-08', 'pago', 2, 3);

-- O teclado foi vendido a 119.90 no pedido 1, antes do aumento de preço.
INSERT INTO item_pedido (id_pedido, id_produto, quantidade, preco_unitario) VALUES
  (1, 1, 1, 119.90), (1, 2, 2, 59.90), (2, 6, 1, 74.90), (3, 3, 1, 899.00), (3, 1, 1, 129.90),
  (4, 3, 2, 899.00), (5, 4, 1, 89.50), (6, 6, 3, 69.90), (6, 4, 2, 89.50);
