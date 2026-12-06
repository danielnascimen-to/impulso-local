package com.vizin.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AvaliacaoRequest(
        @NotNull(message = "Selecione uma nota de 1 a 5 estrelas.")
        @Min(value = 1, message = "A nota mínima é 1.")
        @Max(value = 5, message = "A nota máxima é 5.")
        Integer nota,

        @NotBlank(message = "Escreva um breve comentário sobre sua experiência.")
        @Size(max = 600, message = "O comentário deve ter no máximo 600 caracteres.")
        String comentario
) {
}
