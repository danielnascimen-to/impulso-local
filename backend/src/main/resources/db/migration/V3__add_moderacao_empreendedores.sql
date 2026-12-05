ALTER TABLE empreendedores
    ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE';

ALTER TABLE empreendedores
    ADD COLUMN motivo_rejeicao VARCHAR(255) NULL;

-- Preserva os cadastros ja existentes antes da moderacao
UPDATE empreendedores
SET status = 'APROVADO';

CREATE INDEX idx_empreendedores_status ON empreendedores (status);
