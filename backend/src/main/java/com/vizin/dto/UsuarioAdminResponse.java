package com.vizin.dto;

import com.vizin.model.Role;
import com.vizin.model.Usuario;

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
