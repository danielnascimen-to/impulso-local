CREATE TABLE mensagens_moderacao (
    id BIGINT NOT NULL AUTO_INCREMENT,
    empreendedor_id BIGINT NOT NULL,
    autor_id BIGINT NOT NULL,
    autor_nome VARCHAR(120) NOT NULL,
    autor_admin BOOLEAN NOT NULL DEFAULT FALSE,
    conteudo VARCHAR(1000) NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_msg_mod_empreendedor FOREIGN KEY (empreendedor_id)
        REFERENCES empreendedores (id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_mod_autor FOREIGN KEY (autor_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
);

CREATE INDEX idx_msg_mod_emp_criado ON mensagens_moderacao (empreendedor_id, criado_em);
