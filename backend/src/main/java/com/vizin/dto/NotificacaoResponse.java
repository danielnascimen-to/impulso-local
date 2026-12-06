package com.vizin.dto;

import com.vizin.model.Notificacao;

import java.time.LocalDateTime;

public record NotificacaoResponse(
        Long id,
        String tipo,
        String titulo,
        String descricao,
        String targetTab,
        String targetSecao,
        Long referenciaId,
        boolean lida,
        LocalDateTime criadoEm
) {
    public static NotificacaoResponse fromEntity(Notificacao n) {
        return new NotificacaoResponse(
                n.getId(),
                n.getTipo(),
                n.getTitulo(),
                n.getDescricao(),
                n.getTargetTab(),
                n.getTargetSecao(),
                n.getReferenciaId(),
                n.isLida(),
                n.getCriadoEm()
        );
    }
}
