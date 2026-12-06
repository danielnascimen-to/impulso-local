package com.vizin.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SuporteRequest(
        @NotBlank(message = "Informe seu nome.")
        @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
        String nome,

        @NotBlank(message = "Informe um e-mail para retorno.")
        @Email(message = "Informe um e-mail válido.")
        @Size(max = 120, message = "O e-mail deve ter no máximo 120 caracteres.")
        String email,

        @NotBlank(message = "Selecione ou informe o assunto.")
        @Size(max = 120, message = "O assunto deve ter no máximo 120 caracteres.")
        String assunto,

        @NotBlank(message = "Escreva sua dúvida ou mensagem.")
        @Size(max = 1500, message = "A mensagem deve ter no máximo 1500 caracteres.")
        String mensagem
) {
}
