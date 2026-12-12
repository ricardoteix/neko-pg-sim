-- Pessoas fictícias. Elisa não tem data de nascimento; Davi e Elisa não têm e-mail.
INSERT INTO pessoa (id_pessoa, nome, apelido, data_nascimento) VALUES
  (1, 'Ana Souza', 'Aninha', '1998-03-14'),
  (2, 'Bruno Lima', NULL, '2001-11-02'),
  (3, 'Carla Dias', 'Cacá', '1985-07-30'),
  (4, 'Davi Rocha', NULL, '2009-01-21'),
  (5, 'Elisa Nunes', 'Lili', NULL),
  (6, 'Fábio Melo', NULL, '1972-12-05');

INSERT INTO email (id_email, id_pessoa, endereco) VALUES
  (1, 1, 'ana.souza@exemplo.com'),
  (2, 1, 'ana.trabalho@exemplo.com'),
  (3, 2, 'bruno.lima@exemplo.com'),
  (4, 3, 'carla.dias@exemplo.com'),
  (5, 6, 'fabio.melo@exemplo.com');

INSERT INTO telefone (id_telefone, id_pessoa, numero, tipo) VALUES
  (1, 1, '(00) 90000-0001', 'celular'),
  (2, 1, '(00) 3000-0001', 'trabalho'),
  (3, 2, '(00) 90000-0002', 'celular'),
  (4, 3, '(00) 3000-0003', 'casa'),
  (5, 4, '(00) 90000-0004', 'celular'),
  (6, 4, '(00) 3000-0004', 'casa'),
  (7, 6, '(00) 3000-0006', 'trabalho');
