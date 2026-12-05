package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.CursoRequest;
import com.transformafuturos.impulsolocal.dto.CursoResponse;
import com.transformafuturos.impulsolocal.dto.PaginaResponse;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Curso;
import com.transformafuturos.impulsolocal.repository.CursoRepository;
import com.transformafuturos.impulsolocal.util.PageUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class CursoService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "titulo", "instrutor", "cargaHoraria", "categoria", "criadoEm"
    );
    private static final Sort DEFAULT_SORT = Sort.by(Sort.Direction.DESC, "id");

    private final CursoRepository repository;

    public CursoService(CursoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public PaginaResponse<CursoResponse> listar(String categoria, String busca, Pageable pageable) {
        String filtroCategoria = normalizarFiltro(categoria);
        String filtroBusca = normalizarFiltro(busca);
        Pageable safePageable = PageUtils.sanitize(pageable, ALLOWED_SORT_FIELDS, DEFAULT_SORT);

        Page<CursoResponse> page = repository
                .buscarComFiltros(filtroCategoria, filtroBusca, safePageable)
                .map(CursoResponse::fromEntity);

        return PaginaResponse.fromPage(page);
    }

    @Transactional(readOnly = true)
    public CursoResponse buscarPorId(Long id) {
        Curso curso = repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Curso não encontrado."));
        return CursoResponse.fromEntity(curso);
    }

    @Transactional
    public CursoResponse criar(CursoRequest request) {
        Curso curso = new Curso();
        aplicarDados(curso, request);

        Curso salvo = repository.save(curso);
        return CursoResponse.fromEntity(salvo);
    }

    @Transactional
    public CursoResponse atualizar(Long id, CursoRequest request) {
        Curso curso = repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Curso não encontrado."));

        aplicarDados(curso, request);

        Curso atualizado = repository.save(curso);
        return CursoResponse.fromEntity(atualizado);
    }

    @Transactional
    public void deletar(Long id) {
        if (!repository.existsById(id)) {
            throw new RecursoNaoEncontradoException("Curso não encontrado.");
        }
        repository.deleteById(id);
    }

    private void aplicarDados(Curso entity, CursoRequest request) {
        entity.setTitulo(request.titulo().trim());
        entity.setDescricao(request.descricao().trim());
        entity.setInstrutor(request.instrutor().trim());
        entity.setCargaHoraria(request.cargaHoraria());
        entity.setCategoria(request.categoria().trim());
        entity.setLinkAcesso(request.linkAcesso().trim());
    }

    private String normalizarFiltro(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
