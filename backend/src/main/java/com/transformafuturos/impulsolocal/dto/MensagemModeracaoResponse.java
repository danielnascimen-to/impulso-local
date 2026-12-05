package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.MensagemModeracao;

import java.time.LocalDateTime;

public record MensagemModeracaoResponse(
        Long id,
        Long empreendedorId,
        String autorNome,
        boolean autorAdmin,
        String conteudo,
        LocalDateTime criadoEm
) {
    public static MensagemModeracaoResponse fromEntity(MensagemModeracao m) {
        return new MensagemModeracaoResponse(
                m.getId(),
                m.getEmpreendedor().getId(),
                m.getAutorNome(),
                m.isAutorAdmin(),
                m.getConteudo(),
                m.getCriadoEm()
        );
    }
}
