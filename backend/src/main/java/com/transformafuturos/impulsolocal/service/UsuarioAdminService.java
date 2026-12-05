package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.AlterarRoleUsuarioRequest;
import com.transformafuturos.impulsolocal.dto.PaginaResponse;
import com.transformafuturos.impulsolocal.dto.UsuarioAdminResponse;
import com.transformafuturos.impulsolocal.exception.ConflitoException;
import com.transformafuturos.impulsolocal.exception.CredenciaisInvalidasException;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Role;
import com.transformafuturos.impulsolocal.model.Usuario;
import com.transformafuturos.impulsolocal.repository.UsuarioRepository;
import com.transformafuturos.impulsolocal.security.ContextoAutenticacao;
import com.transformafuturos.impulsolocal.security.UsuarioPrincipal;
import com.transformafuturos.impulsolocal.util.PageUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class UsuarioAdminService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("id", "nome", "email", "role", "ativo");
    private static final Sort DEFAULT_SORT = Sort.by(Sort.Direction.DESC, "id");

    private final UsuarioRepository usuarioRepository;
    private final ContextoAutenticacao contextoAutenticacao;

    public UsuarioAdminService(
            UsuarioRepository usuarioRepository,
            ContextoAutenticacao contextoAutenticacao
    ) {
        this.usuarioRepository = usuarioRepository;
        this.contextoAutenticacao = contextoAutenticacao;
    }

    @Transactional(readOnly = true)
    public PaginaResponse<UsuarioAdminResponse> listarParaAdmin(
            Role role,
            String busca,
            Pageable pageable
    ) {
        Pageable safePageable = PageUtils.sanitize(pageable, ALLOWED_SORT_FIELDS, DEFAULT_SORT);
        Page<UsuarioAdminResponse> page = usuarioRepository
                .buscarParaAdmin(role, normalizarFiltro(busca), safePageable)
                .map(UsuarioAdminResponse::fromEntity);

        return PaginaResponse.fromPage(page);
    }

    @Transactional
    public UsuarioAdminResponse alterarRole(Long id, AlterarRoleUsuarioRequest request) {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário não autenticado."));

        if (principal.getId().equals(id)) {
            throw new ConflitoException("Você não pode alterar o próprio perfil de administrador.");
        }

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));

        if (usuario.getRole() == request.role()) {
            return UsuarioAdminResponse.fromEntity(usuario);
        }

        if (usuario.getRole() == Role.ROLE_ADMIN && request.role() != Role.ROLE_ADMIN) {
            long totalAdminsAtivos = usuarioRepository.countByRoleAndAtivoTrue(Role.ROLE_ADMIN);
            if (totalAdminsAtivos <= 1) {
                throw new ConflitoException("Não é possível remover o último administrador ativo do sistema.");
            }
        }

        usuario.setRole(request.role());
        Usuario salvo = usuarioRepository.save(usuario);
        return UsuarioAdminResponse.fromEntity(salvo);
    }

    private String normalizarFiltro(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
