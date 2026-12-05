package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.security.EmailMasker;

import java.time.LocalDateTime;

public record EmpreendedorResponse(
        Long id,
        String nome,
        String nomeNegocio,
        String ramoAtuacao,
        String telefone,
        String email,
        String localizacao,
        Long usuarioId,
        LocalDateTime criadoEm
) {
    public static EmpreendedorResponse fromEntity(Empreendedor e, boolean exibirEmailCompleto) {
        Long donoId = e.getUsuario() != null ? e.getUsuario().getId() : null;
        String emailVisivel = exibirEmailCompleto
                ? e.getEmail()
                : EmailMasker.mascarar(e.getEmail());

        return new EmpreendedorResponse(
                e.getId(),
                e.getNome(),
                e.getNomeNegocio(),
                e.getRamoAtuacao(),
                e.getTelefone(),
                emailVisivel,
                e.getLocalizacao(),
                donoId,
                e.getCriadoEm()
        );
    }
}
