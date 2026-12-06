CREATE TABLE solicitacoes_exclusao_avaliacao (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    avaliacao_id BIGINT NULL,
    tipo_alvo VARCHAR(20) NOT NULL,
    alvo_id BIGINT NOT NULL,
    alvo_titulo_snapshot VARCHAR(140) NOT NULL,
    avaliacao_autor_snapshot VARCHAR(120) NOT NULL,
    avaliacao_nota_snapshot INT NOT NULL,
    avaliacao_comentario_snapshot VARCHAR(600) NOT NULL,
    solicitante_usuario_id BIGINT NOT NULL,
    solicitante_nome VARCHAR(120) NOT NULL,
    motivo VARCHAR(400) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    resposta_admin VARCHAR(300) NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolvido_em DATETIME NULL,
    CONSTRAINT fk_sol_excl_avaliacao
        FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id) ON DELETE SET NULL,
    CONSTRAINT fk_sol_excl_usuario
        FOREIGN KEY (solicitante_usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE INDEX idx_sol_excl_status ON solicitacoes_exclusao_avaliacao(status, criado_em);
CREATE INDEX idx_sol_excl_avaliacao ON solicitacoes_exclusao_avaliacao(avaliacao_id, status);
