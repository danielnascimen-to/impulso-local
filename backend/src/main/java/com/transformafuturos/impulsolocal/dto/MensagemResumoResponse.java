package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.MensagemModeracao;

import java.time.LocalDateTime;

public record MensagemResumoResponse(
        Long empreendedorId,
        String nomeNegocio,
        Long ultimaMensagemId,
        String ultimoAutorNome,
        boolean ultimoAutorAdmin,
        String previaConteudo,
        LocalDateTime criadoEm
) {
    public static MensagemResumoResponse fromEntity(MensagemModeracao m) {
        String texto = m.getConteudo() != null ? m.getConteudo() : "";
        String previa = texto.length() > 90 ? texto.substring(0, 90) + "..." : texto;
        return new MensagemResumoResponse(
                m.getEmpreendedor().getId(),
                m.getEmpreendedor().getNomeNegocio(),
                m.getId(),
                m.getAutorNome(),
                m.isAutorAdmin(),
                previa,
                m.getCriadoEm()
        );
    }
}
