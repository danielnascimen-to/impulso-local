ALTER TABLE denuncias_servico
    ADD COLUMN servico_titulo_snapshot VARCHAR(120) NULL AFTER servico_id;

ALTER TABLE denuncias_servico
    ADD COLUMN servico_categoria_snapshot VARCHAR(80) NULL AFTER servico_titulo_snapshot;

ALTER TABLE denuncias_servico
    ADD COLUMN nome_negocio_snapshot VARCHAR(120) NULL AFTER servico_categoria_snapshot;

ALTER TABLE denuncias_servico
    ADD COLUMN empreendedor_id_snapshot BIGINT NULL AFTER nome_negocio_snapshot;

UPDATE denuncias_servico d
JOIN servicos s ON s.id = d.servico_id
JOIN empreendedores e ON e.id = s.empreendedor_id
SET d.servico_titulo_snapshot = s.titulo,
    d.servico_categoria_snapshot = s.categoria,
    d.nome_negocio_snapshot = e.nome_negocio,
    d.empreendedor_id_snapshot = e.id;

ALTER TABLE denuncias_servico
    DROP FOREIGN KEY fk_denuncia_servico;

ALTER TABLE denuncias_servico
    MODIFY COLUMN servico_id BIGINT NULL;

ALTER TABLE denuncias_servico
    ADD CONSTRAINT fk_denuncia_servico
        FOREIGN KEY (servico_id) REFERENCES servicos(id) ON DELETE SET NULL;
