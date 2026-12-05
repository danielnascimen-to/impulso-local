package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.enums.StatusModeracao;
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
        StatusModeracao status,
        String motivoRejeicao,
        Long usuarioId,
        LocalDateTime criadoEm
) {
    public static EmpreendedorResponse fromEntity(Empreendedor e, boolean exibirDadosPrivados) {
        Long donoId = e.getUsuario() != null ? e.getUsuario().getId() : null;
        String emailVisivel = exibirDadosPrivados
                ? e.getEmail()
                : EmailMasker.mascarar(e.getEmail());
        String motivoVisivel = exibirDadosPrivados ? e.getMotivoRejeicao() : null;

        return new EmpreendedorResponse(
                e.getId(),
                e.getNome(),
                e.getNomeNegocio(),
                e.getRamoAtuacao(),
                e.getTelefone(),
                emailVisivel,
                e.getLocalizacao(),
                e.getStatus(),
                motivoVisivel,
                donoId,
                e.getCriadoEm()
        );
    }
}
