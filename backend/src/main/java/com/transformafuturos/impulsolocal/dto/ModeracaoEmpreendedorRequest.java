package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.enums.StatusModeracao;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ModeracaoEmpreendedorRequest(
        @NotNull(message = "O status de moderação é obrigatório.")
        StatusModeracao status,

        @Size(max = 255, message = "O motivo da rejeição deve ter no máximo 255 caracteres.")
        String motivoRejeicao
) {
}
