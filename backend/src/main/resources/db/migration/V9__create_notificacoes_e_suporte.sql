CREATE TABLE notificacoes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NULL,
    para_admin BOOLEAN NOT NULL DEFAULT FALSE,
    tipo VARCHAR(20) NOT NULL DEFAULT 'SISTEMA',
    titulo VARCHAR(160) NOT NULL,
    descricao VARCHAR(500) NOT NULL,
    target_tab VARCHAR(30) NULL,
    target_secao VARCHAR(30) NULL,
    referencia_id BIGINT NULL,
    lida BOOLEAN NOT NULL DEFAULT FALSE,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notificacao_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE INDEX idx_notificacoes_usuario ON notificacoes(usuario_id, lida, criado_em);
CREATE INDEX idx_notificacoes_admin ON notificacoes(para_admin, lida, criado_em);

CREATE TABLE mensagens_suporte (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NULL,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL,
    assunto VARCHAR(120) NOT NULL,
    mensagem VARCHAR(1500) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ABERTA',
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_suporte_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE INDEX idx_suporte_status ON mensagens_suporte(status, criado_em);
