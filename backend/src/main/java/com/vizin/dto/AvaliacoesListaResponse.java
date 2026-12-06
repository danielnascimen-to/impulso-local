package com.vizin.dto;

import java.util.List;

public record AvaliacoesListaResponse(
        String tipoAlvo,
        Long alvoId,
        double media,
        long total,
        boolean ehDonoAlvo,
        AvaliacaoItemResponse minhaAvaliacao,
        List<AvaliacaoItemResponse> avaliacoes
) {
}
