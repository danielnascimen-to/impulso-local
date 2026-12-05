package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.enums.TipoAtendimento;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.model.Servico;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ServicoResponse(
        Long id,
        String titulo,
        String descricao,
        BigDecimal preco,
        String categoria,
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
                s.getCriadoEm()
        );
    }
}
