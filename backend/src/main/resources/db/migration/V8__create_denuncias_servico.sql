CREATE TABLE denuncias_servico (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    servico_id BIGINT NOT NULL,
    usuario_id BIGINT NULL,
    motivo VARCHAR(80) NOT NULL,
    detalhes VARCHAR(500) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ABERTA',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_denuncia_servico
        FOREIGN KEY (servico_id) REFERENCES servicos(id) ON DELETE CASCADE,
    CONSTRAINT fk_denuncia_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE INDEX idx_denuncias_servico_status ON denuncias_servico(status, criado_em);
