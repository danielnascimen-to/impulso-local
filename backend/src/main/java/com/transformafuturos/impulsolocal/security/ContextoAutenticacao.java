package com.transformafuturos.impulsolocal.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class ContextoAutenticacao {

    public Optional<UsuarioPrincipal> obterUsuarioLogado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return Optional.empty();
        }
        if (auth.getPrincipal() instanceof UsuarioPrincipal principal) {
            return Optional.of(principal);
        }
        return Optional.empty();
    }

    public boolean podeGerenciar(Long donoUsuarioId) {
        return obterUsuarioLogado()
                .map(p -> p.isAdmin() || (donoUsuarioId != null && donoUsuarioId.equals(p.getId())))
                .orElse(false);
    }

    public boolean podeVerEmailCompleto(Long donoUsuarioId) {
        return podeGerenciar(donoUsuarioId);
    }
}
