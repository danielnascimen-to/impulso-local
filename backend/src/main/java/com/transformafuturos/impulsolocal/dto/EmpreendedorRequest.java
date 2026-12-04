package com.transformafuturos.impulsolocal.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmpreendedorRequest(
        @NotBlank(message = "O nome é obrigatório.")
        @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
        String nome,

        @NotBlank(message = "O nome do negócio é obrigatório.")
        @Size(max = 120, message = "O nome do negócio deve ter no máximo 120 caracteres.")
        String nomeNegocio,

        @NotBlank(message = "O ramo de atuação é obrigatório.")
        @Size(max = 80, message = "O ramo de atuação deve ter no máximo 80 caracteres.")
        String ramoAtuacao,

        @NotBlank(message = "O telefone é obrigatório.")
        @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres.")
        String telefone,

        @NotBlank(message = "O e-mail é obrigatório.")
        @Email(message = "Informe um e-mail válido.")
        @Size(max = 120, message = "O e-mail deve ter no máximo 120 caracteres.")
        String email,

        @NotBlank(message = "A localização é obrigatória.")
        @Size(max = 120, message = "A localização deve ter no máximo 120 caracteres.")
        String localizacao
) {
}
