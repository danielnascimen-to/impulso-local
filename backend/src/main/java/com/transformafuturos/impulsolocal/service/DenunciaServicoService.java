package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.DenunciaServicoRequest;
import com.transformafuturos.impulsolocal.dto.DenunciaServicoResponse;
import com.transformafuturos.impulsolocal.exception.ConflitoException;
import com.transformafuturos.impulsolocal.exception.CredenciaisInvalidasException;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.DenunciaServico;
import com.transformafuturos.impulsolocal.model.Servico;
import com.transformafuturos.impulsolocal.model.Usuario;
import com.transformafuturos.impulsolocal.repository.DenunciaServicoRepository;
import com.transformafuturos.impulsolocal.repository.ServicoRepository;
import com.transformafuturos.impulsolocal.repository.UsuarioRepository;
import com.transformafuturos.impulsolocal.security.ContextoAutenticacao;
import com.transformafuturos.impulsolocal.security.UsuarioPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DenunciaServicoService {

    private final DenunciaServicoRepository denunciaRepository;
    private final ServicoRepository servicoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ContextoAutenticacao contextoAutenticacao;

    public DenunciaServicoService(
            DenunciaServicoRepository denunciaRepository,
            ServicoRepository servicoRepository,
            UsuarioRepository usuarioRepository,
            ContextoAutenticacao contextoAutenticacao
    ) {
        this.denunciaRepository = denunciaRepository;
        this.servicoRepository = servicoRepository;
        this.usuarioRepository = usuarioRepository;
        this.contextoAutenticacao = contextoAutenticacao;
    }

    @Transactional
    public DenunciaServicoResponse criar(Long servicoId, DenunciaServicoRequest request) {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Faça login para denunciar uma postagem."));

        Servico servico = servicoRepository.buscarPorIdComEmpreendedor(servicoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));

        if (denunciaRepository.existsByServicoIdAndUsuarioIdAndStatus(servicoId, principal.getId(), "ABERTA")) {
            throw new ConflitoException("Você já enviou uma denúncia em aberto para este serviço.");
        }

        Usuario usuario = usuarioRepository.findById(principal.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));

        DenunciaServico denuncia = new DenunciaServico();
        denuncia.setServico(servico);
        denuncia.setUsuario(usuario);
        denuncia.setMotivo(request.motivo().trim());
        denuncia.setDetalhes(
                request.detalhes() != null && !request.detalhes().isBlank()
                        ? request.detalhes().trim()
                        : null
        );
        denuncia.setStatus("ABERTA");

        DenunciaServico salva = denunciaRepository.save(denuncia);
        return DenunciaServicoResponse.fromEntity(salva);
    }

    @Transactional(readOnly = true)
    public List<DenunciaServicoResponse> listarParaAdmin(String status) {
        String filtro = (status == null || status.isBlank()) ? null : status.trim().toUpperCase();
        return denunciaRepository.listarComDetalhes(filtro)
                .stream()
                .map(DenunciaServicoResponse::fromEntity)
                .toList();
    }

    @Transactional
    public DenunciaServicoResponse atualizarStatus(Long id, String novoStatus) {
        DenunciaServico denuncia = denunciaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Denúncia não encontrada."));

        String statusNormalizado = (novoStatus == null || novoStatus.isBlank())
                ? "DESCARTADA"
                : novoStatus.trim().toUpperCase();

        denuncia.setStatus(statusNormalizado);
        DenunciaServico salva = denunciaRepository.save(denuncia);
        return DenunciaServicoResponse.fromEntity(salva);
    }
}
