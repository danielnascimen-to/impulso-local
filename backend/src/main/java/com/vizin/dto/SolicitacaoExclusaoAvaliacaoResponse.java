package com.vizin.dto;

import com.vizin.model.SolicitacaoExclusaoAvaliacao;

import java.time.LocalDateTime;

public record SolicitacaoExclusaoAvaliacaoResponse(
        Long id,
        Long avaliacaoId,
        String tipoAlvo,
        Long alvoId,
        String alvoTitulo,
        String avaliacaoAutor,
        int avaliacaoNota,
        String avaliacaoComentario,
        String solicitanteNome,
        String motivo,
        String status,
        String respostaAdmin,
        LocalDateTime criadoEm,
        LocalDateTime resolvidoEm
) {
    public static SolicitacaoExclusaoAvaliacaoResponse fromEntity(SolicitacaoExclusaoAvaliacao s) {
        return new SolicitacaoExclusaoAvaliacaoResponse(
                s.getId(),
                s.getAvaliacaoId(),
                s.getTipoAlvo(),
                s.getAlvoId(),
                s.getAlvoTituloSnapshot(),
                s.getAvaliacaoAutorSnapshot(),
                s.getAvaliacaoNotaSnapshot(),
                s.getAvaliacaoComentarioSnapshot(),
                s.getSolicitanteNome(),
                s.getMotivo(),
                s.getStatus(),
                s.getRespostaAdmin(),
                s.getCriadoEm(),
                s.getResolvidoEm()
        );
    }
}
