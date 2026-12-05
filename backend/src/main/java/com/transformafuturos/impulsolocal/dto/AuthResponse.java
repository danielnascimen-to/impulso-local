package com.transformafuturos.impulsolocal.dto;

public record AuthResponse(
        String tokenType,
        String accessToken,
        long expiresInSeconds,
        UsuarioResponse usuario
) {
    public static AuthResponse bearer(String token, long expirationMs, UsuarioResponse usuario) {
        return new AuthResponse("Bearer", token, expirationMs / 1000L, usuario);
    }
}
