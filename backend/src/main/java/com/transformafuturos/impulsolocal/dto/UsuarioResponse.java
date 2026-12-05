package com.transformafuturos.impulsolocal.dto;

import com.transformafuturos.impulsolocal.model.Role;
import com.transformafuturos.impulsolocal.model.Usuario;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        LocalDate dataNascimento,
        Role role,
        LocalDateTime criadoEm
) {
    public static UsuarioResponse fromEntity(Usuario u) {
        return new UsuarioResponse(
                u.getId(),
                u.getNome(),
                u.getEmail(),
                u.getDataNascimento(),
                u.getRole(),
                u.getCriadoEm()
        );
    }
}
