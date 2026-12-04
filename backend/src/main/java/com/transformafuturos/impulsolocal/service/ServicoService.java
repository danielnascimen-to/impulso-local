package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.ServicoRequest;
import com.transformafuturos.impulsolocal.dto.ServicoResponse;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.model.Servico;
import com.transformafuturos.impulsolocal.repository.EmpreendedorRepository;
import com.transformafuturos.impulsolocal.repository.ServicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ServicoService {

    private final ServicoRepository servicoRepository;
    private final EmpreendedorRepository empreendedorRepository;

    public ServicoService(
            ServicoRepository servicoRepository,
            EmpreendedorRepository empreendedorRepository
    ) {
        this.servicoRepository = servicoRepository;
        this.empreendedorRepository = empreendedorRepository;
    }

    @Transactional(readOnly = true)
    public List<ServicoResponse> listar(String categoria, Long empreendedorId) {
        String filtroCategoria = (categoria == null || categoria.isBlank()) ? null : categoria.trim();

        return servicoRepository.buscarComFiltros(filtroCategoria, empreendedorId)
                .stream()
                .map(ServicoResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServicoResponse buscarPorId(Long id) {
        Servico servico = servicoRepository.buscarPorIdComEmpreendedor(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));
        return ServicoResponse.fromEntity(servico);
    }

    @Transactional
    public ServicoResponse criar(ServicoRequest request) {
        Empreendedor empreendedor = empreendedorRepository.findById(request.empreendedorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor informado não encontrado."));

        Servico servico = new Servico();
        aplicarDados(servico, request, empreendedor);

        Servico salvo = servicoRepository.save(servico);
        return ServicoResponse.fromEntity(salvo);
    }

    @Transactional
    public ServicoResponse atualizar(Long id, ServicoRequest request) {
        Servico servico = servicoRepository.buscarPorIdComEmpreendedor(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));

        Empreendedor empreendedor = empreendedorRepository.findById(request.empreendedorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor informado não encontrado."));

        aplicarDados(servico, request, empreendedor);

        Servico atualizado = servicoRepository.save(servico);
        return ServicoResponse.fromEntity(atualizado);
    }

    @Transactional
    public void deletar(Long id) {
        if (!servicoRepository.existsById(id)) {
            throw new RecursoNaoEncontradoException("Serviço não encontrado.");
        }
        servicoRepository.deleteById(id);
    }

    private void aplicarDados(Servico entity, ServicoRequest request, Empreendedor empreendedor) {
        entity.setTitulo(request.titulo().trim());
        entity.setDescricao(request.descricao().trim());
        entity.setPreco(request.preco());
        entity.setCategoria(request.categoria().trim());
        entity.setEmpreendedor(empreendedor);
    }
}
