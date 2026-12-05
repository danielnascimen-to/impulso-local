package com.transformafuturos.impulsolocal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DenunciaServicoRequest(
        @NotBlank(message = "Selecione o motivo da denúncia.")
        @Size(max = 80, message = "O motivo deve ter no máximo 80 caracteres.")
        String motivo,

        @Size(max = 500, message = "Os detalhes devem ter no máximo 500 caracteres.")
        String detalhes
) {
}
