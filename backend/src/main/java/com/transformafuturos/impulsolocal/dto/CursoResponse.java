package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.Curso;

import java.time.LocalDateTime;

public record CursoResponse(
        Long id,
        String titulo,
        String descricao,
        String instrutor,
        Integer cargaHoraria,
        String categoria,
        String linkAcesso,
        LocalDateTime criadoEm
) {
    public static CursoResponse fromEntity(Curso c) {
        return new CursoResponse(
                c.getId(),
                c.getTitulo(),
                c.getDescricao(),
                c.getInstrutor(),
                c.getCargaHoraria(),
                c.getCategoria(),
                c.getLinkAcesso(),
                c.getCriadoEm()
        );
    }
}
