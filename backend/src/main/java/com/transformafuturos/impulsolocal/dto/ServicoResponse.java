package com.transformafuturos.impulsolocal.dto;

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
        String localizacao,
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
                e.getLocalizacao(),
                s.getCriadoEm()
        );
    }
}
