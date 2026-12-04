CREATE TABLE IF NOT EXISTS empreendedores (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    nome_negocio VARCHAR(120) NOT NULL,
    ramo_atuacao VARCHAR(80) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    localizacao VARCHAR(120) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS servicos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    descricao TEXT NOT NULL,
    preco DECIMAL(10, 2) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    empreendedor_id BIGINT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_servico_empreendedor
        FOREIGN KEY (empreendedor_id) REFERENCES empreendedores(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cursos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    instrutor VARCHAR(120) NOT NULL,
    carga_horaria INT NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    link_acesso VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO empreendedores (id, nome, nome_negocio, ramo_atuacao, telefone, email, localizacao) VALUES
(1, 'Mariana Costa', 'Ateliê Linha Firme', 'Moda e Costura', '(21) 99123-4567', 'mariana@linhafirme.com', 'Fonseca - Niterói/RJ'),
(2, 'Carlos Eduardo Silva', 'TechBairro Reparos', 'Manutenção de Eletrônicos', '(21) 98234-5678', 'carlos@techbairro.com', 'São Gonçalo/RJ'),
(3, 'Juliana Oliveira', 'Sabor da Comunidade', 'Gastronomia Artesanal', '(21) 97345-6789', 'juliana@sabordacomunidade.com', 'Barreto - Niterói/RJ');

INSERT IGNORE INTO servicos (id, titulo, descricao, preco, categoria, empreendedor_id) VALUES
(1, 'Ajuste e Reforma de Roupas Sociais', 'Bainha, ajuste de cintura e troca de zíper com entrega em até 48h.', 45.00, 'Costura', 1),
(2, 'Formatação e Limpeza de Notebook', 'Backup de arquivos, instalação de sistema operacional e troca de pasta térmica.', 120.00, 'Tecnologia', 2),
(3, 'Kit Marmitas Congeladas (5 unidades)', 'Refeições caseiras preparadas semanalmente sob encomenda para trabalhadores locais.', 95.00, 'Alimentação', 3);

INSERT IGNORE INTO cursos (id, titulo, descricao, instrutor, carga_horaria, categoria, link_acesso) VALUES
(1, 'Precificação Prática para Microempreendedores', 'Aprenda a calcular custos fixos, variáveis e margem de lucro sem planilhas complexas.', 'Profa. Fernanda Lima', 8, 'Finanças', 'https://sebrae.com.br/sites/PortalSebrae/cursosonline'),
(2, 'WhatsApp Business e Catálogo Digital', 'Organize pedidos, respostas rápidas e divulgação local para aumentar vendas no bairro.', 'Prof. Ricardo Mendes', 6, 'Marketing Digital', 'https://sebrae.com.br/sites/PortalSebrae/cursosonline'),
(3, 'Formalização MEI e Controle de Caixa', 'Passo a passo para abrir o MEI, emitir notas e separar finanças pessoais das do negócio.', 'Profa. Camila Rocha', 10, 'Gestão', 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor');
