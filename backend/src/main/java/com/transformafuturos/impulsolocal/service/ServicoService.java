package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.PaginaResponse;
import com.transformafuturos.impulsolocal.dto.ServicoRequest;
import com.transformafuturos.impulsolocal.dto.ServicoResponse;
import com.transformafuturos.impulsolocal.enums.StatusModeracao;
import com.transformafuturos.impulsolocal.exception.AcessoNegadoException;
import com.transformafuturos.impulsolocal.exception.ConflitoException;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.model.Servico;
import com.transformafuturos.impulsolocal.repository.EmpreendedorRepository;
import com.transformafuturos.impulsolocal.repository.ServicoRepository;
import com.transformafuturos.impulsolocal.security.ContextoAutenticacao;
import com.transformafuturos.impulsolocal.util.PageUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class ServicoService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "titulo", "preco", "categoria", "criadoEm"
    );
    private static final Sort DEFAULT_SORT = Sort.by(Sort.Direction.DESC, "id");

    private final ServicoRepository servicoRepository;
    private final EmpreendedorRepository empreendedorRepository;
    private final ContextoAutenticacao contextoAutenticacao;

    public ServicoService(
            ServicoRepository servicoRepository,
            EmpreendedorRepository empreendedorRepository,
            ContextoAutenticacao contextoAutenticacao
    ) {
        this.servicoRepository = servicoRepository;
        this.empreendedorRepository = empreendedorRepository;
        this.contextoAutenticacao = contextoAutenticacao;
    }

    @Transactional(readOnly = true)
    public PaginaResponse<ServicoResponse> listar(
            String categoria,
            Long empreendedorId,
            String busca,
            Pageable pageable
    ) {
        String filtroCategoria = normalizarFiltro(categoria);
        String filtroBusca = normalizarFiltro(busca);
        Pageable safePageable = PageUtils.sanitize(pageable, ALLOWED_SORT_FIELDS, DEFAULT_SORT);

        Page<ServicoResponse> page = servicoRepository
                .buscarComFiltros(StatusModeracao.APROVADO, filtroCategoria, empreendedorId, filtroBusca, safePageable)
                .map(ServicoResponse::fromEntity);

        return PaginaResponse.fromPage(page);
    }

    @Transactional(readOnly = true)
    public ServicoResponse buscarPorId(Long id) {
        Servico servico = servicoRepository.buscarPorIdComEmpreendedor(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));

        Long donoId = servico.getEmpreendedor().getUsuario() != null
                ? servico.getEmpreendedor().getUsuario().getId()
                : null;
        boolean podeGerenciar = contextoAutenticacao.podeGerenciar(donoId);

        if (servico.getEmpreendedor().getStatus() != StatusModeracao.APROVADO && !podeGerenciar) {
            throw new RecursoNaoEncontradoException("Serviço não encontrado.");
        }

        return ServicoResponse.fromEntity(servico);
    }

    @Transactional
    public ServicoResponse criar(ServicoRequest request) {
        Empreendedor empreendedor = empreendedorRepository.buscarPorIdComUsuario(request.empreendedorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor informado não encontrado."));

        validarPropriedade(empreendedor, "Você só pode cadastrar serviços para um empreendedor de sua propriedade.");
        validarEmpreendedorAprovado(empreendedor, "Somente empreendedores aprovados pela moderação podem cadastrar serviços.");

        Servico servico = new Servico();
        aplicarDados(servico, request, empreendedor);

        Servico salvo = servicoRepository.save(servico);
        return ServicoResponse.fromEntity(salvo);
    }

    @Transactional
    public ServicoResponse atualizar(Long id, ServicoRequest request) {
        Servico servico = servicoRepository.buscarPorIdComEmpreendedor(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));

        validarPropriedade(servico.getEmpreendedor(), "Você não tem permissão para alterar este serviço.");

        Empreendedor empreendedor = empreendedorRepository.buscarPorIdComUsuario(request.empreendedorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor informado não encontrado."));

        validarPropriedade(empreendedor, "Você não tem permissão para vincular este serviço a outro empreendedor.");
        validarEmpreendedorAprovado(empreendedor, "Somente empreendedores aprovados pela moderação podem manter serviços publicados.");

        aplicarDados(servico, request, empreendedor);

        Servico atualizado = servicoRepository.save(servico);
        return ServicoResponse.fromEntity(atualizado);
    }

    @Transactional
    public void deletar(Long id) {
        Servico servico = servicoRepository.buscarPorIdComEmpreendedor(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));

        validarPropriedade(servico.getEmpreendedor(), "Você não tem permissão para excluir este serviço.");

        servicoRepository.delete(servico);
    }

    private void validarPropriedade(Empreendedor empreendedor, String mensagemErro) {
        Long donoId = empreendedor.getUsuario() != null ? empreendedor.getUsuario().getId() : null;
        if (!contextoAutenticacao.podeGerenciar(donoId)) {
            throw new AcessoNegadoException(mensagemErro);
        }
    }

    private void validarEmpreendedorAprovado(Empreendedor empreendedor, String mensagemErro) {
        if (empreendedor.getStatus() != StatusModeracao.APROVADO) {
            throw new ConflitoException(mensagemErro);
        }
    }

    private void aplicarDados(Servico entity, ServicoRequest request, Empreendedor empreendedor) {
        entity.setTitulo(request.titulo().trim());
        entity.setDescricao(request.descricao().trim());
        entity.setPreco(request.preco());
        entity.setCategoria(request.categoria().trim());
        entity.setEmpreendedor(empreendedor);
    }

    private String normalizarFiltro(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
