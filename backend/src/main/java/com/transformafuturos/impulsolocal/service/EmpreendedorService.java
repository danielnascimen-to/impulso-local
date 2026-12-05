package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.EmpreendedorRequest;
import com.transformafuturos.impulsolocal.dto.EmpreendedorResponse;
import com.transformafuturos.impulsolocal.exception.AcessoNegadoException;
import com.transformafuturos.impulsolocal.exception.ConflitoException;
import com.transformafuturos.impulsolocal.exception.CredenciaisInvalidasException;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.model.Usuario;
import com.transformafuturos.impulsolocal.repository.EmpreendedorRepository;
import com.transformafuturos.impulsolocal.repository.UsuarioRepository;
import com.transformafuturos.impulsolocal.security.ContextoAutenticacao;
import com.transformafuturos.impulsolocal.security.UsuarioPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EmpreendedorService {

    private final EmpreendedorRepository repository;
    private final UsuarioRepository usuarioRepository;
    private final ContextoAutenticacao contextoAutenticacao;

    public EmpreendedorService(
            EmpreendedorRepository repository,
            UsuarioRepository usuarioRepository,
            ContextoAutenticacao contextoAutenticacao
    ) {
        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
        this.contextoAutenticacao = contextoAutenticacao;
    }

    @Transactional(readOnly = true)
    public List<EmpreendedorResponse> listar(String ramo, String localizacao) {
        String filtroRamo = normalizarFiltro(ramo);
        String filtroLocalizacao = normalizarFiltro(localizacao);

        return repository.buscarComFiltros(filtroRamo, filtroLocalizacao)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public EmpreendedorResponse buscarPorId(Long id) {
        Empreendedor empreendedor = repository.buscarPorIdComUsuario(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));
        return toResponse(empreendedor);
    }

    @Transactional
    public EmpreendedorResponse criar(EmpreendedorRequest request) {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário não autenticado."));

        String email = request.email().trim().toLowerCase();
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new ConflitoException("Já existe um empreendedor cadastrado com este e-mail.");
        }

        Usuario dono = usuarioRepository.findById(principal.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário autenticado não encontrado."));

        Empreendedor empreendedor = new Empreendedor();
        aplicarDados(empreendedor, request, email);
        empreendedor.setUsuario(dono);

        Empreendedor salvo = repository.save(empreendedor);
        return EmpreendedorResponse.fromEntity(salvo, true);
    }

    @Transactional
    public EmpreendedorResponse atualizar(Long id, EmpreendedorRequest request) {
        Empreendedor empreendedor = repository.buscarPorIdComUsuario(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));

        validarPropriedade(empreendedor, "Você não tem permissão para alterar este empreendedor.");

        String email = request.email().trim().toLowerCase();
        if (repository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new ConflitoException("Já existe outro empreendedor cadastrado com este e-mail.");
        }

        aplicarDados(empreendedor, request, email);

        Empreendedor atualizado = repository.save(empreendedor);
        return EmpreendedorResponse.fromEntity(atualizado, true);
    }

    @Transactional
    public void deletar(Long id) {
        Empreendedor empreendedor = repository.buscarPorIdComUsuario(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));

        validarPropriedade(empreendedor, "Você não tem permissão para excluir este empreendedor.");

        repository.delete(empreendedor);
    }

    private EmpreendedorResponse toResponse(Empreendedor e) {
        boolean podeVerEmail = contextoAutenticacao.podeVerEmailCompleto(extrairDonoId(e));
        return EmpreendedorResponse.fromEntity(e, podeVerEmail);
    }

    private void validarPropriedade(Empreendedor empreendedor, String mensagemErro) {
        if (!contextoAutenticacao.podeGerenciar(extrairDonoId(empreendedor))) {
            throw new AcessoNegadoException(mensagemErro);
        }
    }

    private Long extrairDonoId(Empreendedor empreendedor) {
        return empreendedor.getUsuario() != null ? empreendedor.getUsuario().getId() : null;
    }

    private void aplicarDados(Empreendedor entity, EmpreendedorRequest request, String emailNormalizado) {
        entity.setNome(request.nome().trim());
        entity.setNomeNegocio(request.nomeNegocio().trim());
        entity.setRamoAtuacao(request.ramoAtuacao().trim());
        entity.setTelefone(request.telefone().trim());
        entity.setEmail(emailNormalizado);
        entity.setLocalizacao(request.localizacao().trim());
    }

    private String normalizarFiltro(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
