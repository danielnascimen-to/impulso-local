package com.vizin.dto;

import com.vizin.enums.TipoAtendimento;
import com.vizin.model.Empreendedor;
import com.vizin.model.Servico;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ServicoResponse(
        Long id,
        String titulo,
        String descricao,
        BigDecimal preco,
        String categoria,
        String imagemUrl,
        Long empreendedorId,
        String nomeEmpreendedor,
        String nomeNegocio,
        String ramoAtuacao,
        String telefone,
        String email,
        String localizacao,
        TipoAtendimento tipoAtendimento,
        String instagram,
        String sitePortfolio,
        String imagemEmpreendedor,
        LocalDateTime criadoEm
) {
    public static ServicoResponse fromEntity(Servico s) {
        Empreendedor e = s.getEmpreendedor();
        return new ServicoResponse(
                s.getId(),
                s.getTitulo(),
                s.getDescricao(),
                s.getPreco(),
                s.getCategoria(),
                s.getImagemUrl(),
                e.getId(),
                e.getNome(),
                e.getNomeNegocio(),
                e.getRamoAtuacao(),
                e.getTelefone(),
                e.getEmail(),
                e.getLocalizacao(),
                e.getTipoAtendimento(),
                e.getInstagram(),
                e.getSitePortfolio(),
                e.getImagemUrl(),
                s.getCriadoEm()
        );
    }
}
