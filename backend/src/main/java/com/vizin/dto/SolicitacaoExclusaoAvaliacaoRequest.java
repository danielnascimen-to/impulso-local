package com.vizin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SolicitacaoExclusaoAvaliacaoRequest(
        @NotBlank(message = "Informe o motivo da solicitação de exclusão.")
        @Size(max = 400, message = "O motivo deve ter no máximo 400 caracteres.")
        String motivo
) {
}
