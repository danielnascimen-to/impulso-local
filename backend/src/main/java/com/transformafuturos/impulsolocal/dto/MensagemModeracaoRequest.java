package com.transformafuturos.impulsolocal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MensagemModeracaoRequest(
        @NotBlank(message = "Escreva uma mensagem antes de enviar.")
        @Size(max = 1000, message = "A mensagem deve ter no máximo 1000 caracteres.")
        String conteudo
) {
}
