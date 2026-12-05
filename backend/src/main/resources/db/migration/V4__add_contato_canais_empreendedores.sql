ALTER TABLE empreendedores
    ADD COLUMN tipo_atendimento VARCHAR(20) NOT NULL DEFAULT 'PRESENCIAL';

ALTER TABLE empreendedores
    ADD COLUMN instagram VARCHAR(60) NULL;

ALTER TABLE empreendedores
    ADD COLUMN site_portfolio VARCHAR(255) NULL;

CREATE INDEX idx_empreendedores_tipo_atendimento ON empreendedores (tipo_atendimento);
