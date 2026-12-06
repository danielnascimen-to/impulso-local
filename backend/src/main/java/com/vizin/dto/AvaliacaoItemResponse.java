package com.vizin.dto;

import com.vizin.model.Avaliacao;

import java.time.LocalDateTime;

public record AvaliacaoItemResponse(
        Long id,
        Long usuarioId,
        String autorNome,
        int nota,
        String comentario,
        boolean podeExcluir,
        LocalDateTime criadoEm,
        LocalDateTime atualizadoEm
) {
    public static AvaliacaoItemResponse fromEntity(Avaliacao a, Long usuarioLogadoId, boolean isAdmin) {
        boolean dono = usuarioLogadoId != null && usuarioLogadoId.equals(a.getUsuarioId());
        return new AvaliacaoItemResponse(
                a.getId(),
                a.getUsuarioId(),
                a.getAutorNome(),
                a.getNota(),
                a.getComentario(),
                dono || isAdmin,
                a.getCriadoEm(),
                a.getAtualizadoEm()
        );
    }
}
