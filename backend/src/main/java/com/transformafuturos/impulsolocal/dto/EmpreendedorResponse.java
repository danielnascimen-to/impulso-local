package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.Empreendedor;

import java.time.LocalDateTime;

public record EmpreendedorResponse(
        Long id,
        String nome,
        String nomeNegocio,
        String ramoAtuacao,
        String telefone,
        String email,
        String localizacao,
        LocalDateTime criadoEm
) {
    public static EmpreendedorResponse fromEntity(Empreendedor e) {
        return new EmpreendedorResponse(
                e.getId(),
                e.getNome(),
                e.getNomeNegocio(),
                e.getRamoAtuacao(),
                e.getTelefone(),
                e.getEmail(),
                e.getLocalizacao(),
                e.getCriadoEm()
        );
    }
}
