package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.EmpreendedorRequest;
import com.transformafuturos.impulsolocal.dto.EmpreendedorResponse;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.repository.EmpreendedorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EmpreendedorService {

    private final EmpreendedorRepository repository;

    public EmpreendedorService(EmpreendedorRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<EmpreendedorResponse> listar(String ramo, String localizacao) {
        String filtroRamo = normalizarFiltro(ramo);
        String filtroLocalizacao = normalizarFiltro(localizacao);

        return repository.buscarComFiltros(filtroRamo, filtroLocalizacao)
                .stream()
                .map(EmpreendedorResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public EmpreendedorResponse buscarPorId(Long id) {
        Empreendedor empreendedor = repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));
        return EmpreendedorResponse.fromEntity(empreendedor);
    }

    @Transactional
    public EmpreendedorResponse criar(EmpreendedorRequest request) {
        String email = request.email().trim().toLowerCase();
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Já existe um empreendedor cadastrado com este e-mail.");
        }

        Empreendedor empreendedor = new Empreendedor();
        aplicarDados(empreendedor, request, email);

        Empreendedor salvo = repository.save(empreendedor);
        return EmpreendedorResponse.fromEntity(salvo);
    }

    @Transactional
    public EmpreendedorResponse atualizar(Long id, EmpreendedorRequest request) {
        Empreendedor empreendedor = repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));

        String email = request.email().trim().toLowerCase();
        if (repository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new IllegalArgumentException("Já existe outro empreendedor cadastrado com este e-mail.");
        }

        aplicarDados(empreendedor, request, email);

        Empreendedor atualizado = repository.save(empreendedor);
        return EmpreendedorResponse.fromEntity(atualizado);
    }

    @Transactional
    public void deletar(Long id) {
        if (!repository.existsById(id)) {
            throw new RecursoNaoEncontradoException("Empreendedor não encontrado.");
        }
        repository.deleteById(id);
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
