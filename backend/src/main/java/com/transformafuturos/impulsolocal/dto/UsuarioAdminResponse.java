package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.Role;
import com.transformafuturos.impulsolocal.model.Usuario;

public record UsuarioAdminResponse(
        Long id,
        String nome,
        String email,
        Role role,
        boolean ativo
) {
    public static UsuarioAdminResponse fromEntity(Usuario u) {
        return new UsuarioAdminResponse(
                u.getId(),
                u.getNome(),
                u.getEmail(),
                u.getRole(),
                Boolean.TRUE.equals(u.isAtivo())
        );
    }
}
