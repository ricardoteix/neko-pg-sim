-- CPFs, CNPJs, CNHs e telefones são inválidos de propósito.
INSERT INTO colaborador (id_colaborador, nome, cpf, email, telefone) VALUES
  (1, 'Alice Monteiro', '00000000100', 'alice.monteiro@exemplo.com', '(00) 90000-0101'),
  (2, 'Breno Queiroz', '00000000200', 'breno.queiroz@exemplo.com', '(00) 90000-0102'),
  (3, 'Cecília Barros', '00000000300', 'cecilia.barros@exemplo.com', '(00) 90000-0103'),
  (4, 'Diego Farias', '00000000400', 'diego.farias@exemplo.com', '(00) 90000-0104'),
  (5, 'Ester Galvão', '00000000500', 'ester.galvao@exemplo.com', '(00) 90000-0105'),
  (6, 'Felipe Arruda', '00000000600', 'felipe.arruda@exemplo.com', '(00) 90000-0106');

INSERT INTO coordenador (id_colaborador, turno) VALUES (1, 'manhã'), (2, 'tarde');

-- O veículo 3 não é branco, o 4 está sem adesivo e o 5 não tem entregador.
INSERT INTO veiculo (id_veiculo, placa, tipo, cor, tem_adesivo) VALUES
  (1, 'AAA0A01', 'moto', 'branco', true),
  (2, 'AAA0A02', 'carro', 'branco', true),
  (3, 'AAA0A03', 'carro', 'prata', true),
  (4, 'AAA0A04', 'caminhão', 'branco', false),
  (5, 'AAA0A05', 'moto', 'branco', true);

INSERT INTO entregador (id_colaborador, cnh, id_veiculo) VALUES
  (3, '00000000003', 1), (4, '00000000004', 2), (5, '00000000005', 3), (6, '00000000006', 4);

INSERT INTO cliente (id_cliente, nome, telefone) VALUES
  (1, 'Gustavo Leal', '(00) 90000-0201'),
  (2, 'Íris Tavares', '(00) 90000-0202'),
  (3, 'João Siqueira', NULL),
  (4, 'Karina Bastos', '(00) 90000-0204');

INSERT INTO loja_parceira (id_loja, nome, cnpj) VALUES
  (1, 'NExT Marketplace', '00000000000100'),
  (2, 'Livraria Exemplo', '00000000000200'),
  (3, 'Casa Exemplo', '00000000000300');

INSERT INTO pacote (id_pacote, codigo_rastreio, peso_kg, endereco_entrega, id_cliente, id_loja) VALUES
  (1, 'NX0001', 0.80, 'Rua das Flores, 10', 1, 1),
  (2, 'NX0002', 4.50, 'Avenida Central, 250', 2, 1),
  (3, 'NX0003', 0.45, 'Rua do Sol, 9999', 3, 2),
  (4, 'NX0004', 12.30, 'Travessa da Paz, 7', 4, 3),
  (5, 'NX0005', 1.10, 'Rua das Flores, 42', 1, 2),
  (6, 'NX0006', 2.75, 'Rua Nova, 300', 2, 3),
  (7, 'NX0007', 0.30, 'Avenida Central, 18', 4, 2);

INSERT INTO rota (id_rota, data_rota, regiao, qtd_pacotes_prevista, id_entregador, id_coordenador) VALUES
  (1, '2026-05-04', 'Centro', 3, 3, 1),
  (2, '2026-05-04', 'Zona Norte', 2, 4, 1),
  (3, '2026-05-05', 'Centro', 2, 3, 2),
  (4, '2026-05-06', 'Zona Sul', 2, 5, 2);

-- Os pacotes 3 e 6 falharam na primeira tentativa. O pacote 3 falhou de novo.
INSERT INTO entrega (id_rota, id_pacote, ordem_parada, status, finalizada_em) VALUES
  (1, 1, 1, 'entregue', '2026-05-04 09:15'),
  (1, 2, 2, 'entregue', '2026-05-04 10:02'),
  (1, 3, 3, 'falhou', '2026-05-04 11:20'),
  (2, 4, 1, 'entregue', '2026-05-04 14:40'),
  (2, 6, 2, 'falhou', '2026-05-04 15:35'),
  (3, 3, 1, 'falhou', '2026-05-05 09:50'),
  (3, 6, 2, 'entregue', '2026-05-05 10:30'),
  (4, 5, 1, 'pendente', NULL),
  (4, 7, 2, 'pendente', NULL);

INSERT INTO ocorrencia (id_ocorrencia, id_rota, id_pacote, tipo, descricao, aberta_em, resolvida_em) VALUES
  (1, 1, 3, 'endereço inexistente', 'O número 9999 não existe na rua.', '2026-05-04 11:10', '2026-05-04 16:00'),
  (2, 2, 6, 'cliente ausente', NULL, '2026-05-04 15:30', '2026-05-04 18:20'),
  (3, 3, 3, 'endereço inexistente', 'O endereço corrigido também não foi encontrado.', '2026-05-05 09:45', NULL);
