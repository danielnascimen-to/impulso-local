package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.Role;
import jakarta.validation.constraints.NotNull;

public record AlterarRoleUsuarioRequest(
        @NotNull(message = "Informe o novo perfil (ROLE_USER ou ROLE_ADMIN).")
        Role role
) {
}
