CREATE TABLE avaliacoes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_alvo VARCHAR(20) NOT NULL,
    alvo_id BIGINT NOT NULL,
    usuario_id BIGINT NULL,
    autor_nome VARCHAR(120) NOT NULL,
    nota INT NOT NULL,
    comentario VARCHAR(600) NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_avaliacao_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT uk_avaliacao_usuario_alvo
        UNIQUE (tipo_alvo, alvo_id, usuario_id)
);

CREATE INDEX idx_avaliacoes_alvo ON avaliacoes(tipo_alvo, alvo_id, criado_em);
