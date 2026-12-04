package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.CursoRequest;
import com.transformafuturos.impulsolocal.dto.CursoResponse;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Curso;
import com.transformafuturos.impulsolocal.repository.CursoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CursoService {

    private final CursoRepository repository;

    public CursoService(CursoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CursoResponse> listar(String categoria, String busca) {
        String filtroCategoria = normalizarFiltro(categoria);
        String filtroBusca = normalizarFiltro(busca);

        return repository.buscarComFiltros(filtroCategoria, filtroBusca)
                .stream()
                .map(CursoResponse::fromEntity)
                .toList();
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
