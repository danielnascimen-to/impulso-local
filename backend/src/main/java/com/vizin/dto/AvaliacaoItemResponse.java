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
        boolean podeSolicitarExclusao,
        boolean exclusaoSolicitada,
        LocalDateTime criadoEm,
        LocalDateTime atualizadoEm
) {
    public static AvaliacaoItemResponse fromEntity(
            Avaliacao a,
            Long usuarioLogadoId,
            boolean isAdmin,
            boolean ehDonoAlvo,
            boolean exclusaoSolicitada
    ) {
        boolean donoComentario = usuarioLogadoId != null && usuarioLogadoId.equals(a.getUsuarioId());
        boolean podeExcluir = donoComentario || isAdmin;
        boolean podeSolicitar = ehDonoAlvo && !podeExcluir && !exclusaoSolicitada;
        return new AvaliacaoItemResponse(
                a.getId(),
                a.getUsuarioId(),
                a.getAutorNome(),
                a.getNota(),
                a.getComentario(),
                podeExcluir,
                podeSolicitar,
                exclusaoSolicitada,
                a.getCriadoEm(),
                a.getAtualizadoEm()
        );
    }
}
