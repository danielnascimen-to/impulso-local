package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.MensagemModeracaoRequest;
import com.transformafuturos.impulsolocal.dto.MensagemModeracaoResponse;
import com.transformafuturos.impulsolocal.dto.MensagemResumoResponse;
import com.transformafuturos.impulsolocal.exception.AcessoNegadoException;
import com.transformafuturos.impulsolocal.exception.CredenciaisInvalidasException;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import com.transformafuturos.impulsolocal.model.MensagemModeracao;
import com.transformafuturos.impulsolocal.model.Usuario;
import com.transformafuturos.impulsolocal.repository.EmpreendedorRepository;
import com.transformafuturos.impulsolocal.repository.MensagemModeracaoRepository;
import com.transformafuturos.impulsolocal.repository.UsuarioRepository;
import com.transformafuturos.impulsolocal.security.ContextoAutenticacao;
import com.transformafuturos.impulsolocal.security.UsuarioPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MensagemModeracaoService {

    private final MensagemModeracaoRepository mensagemRepository;
    private final EmpreendedorRepository empreendedorRepository;
    private final UsuarioRepository usuarioRepository;
    private final ContextoAutenticacao contextoAutenticacao;

    public MensagemModeracaoService(
            MensagemModeracaoRepository mensagemRepository,
            EmpreendedorRepository empreendedorRepository,
            UsuarioRepository usuarioRepository,
            ContextoAutenticacao contextoAutenticacao
    ) {
        this.mensagemRepository = mensagemRepository;
        this.empreendedorRepository = empreendedorRepository;
        this.usuarioRepository = usuarioRepository;
        this.contextoAutenticacao = contextoAutenticacao;
    }

    @Transactional(readOnly = true)
    public List<MensagemModeracaoResponse> listar(Long empreendedorId) {
        Empreendedor empreendedor = empreendedorRepository.buscarPorIdComUsuario(empreendedorId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));

        validarAcesso(empreendedor);

        return mensagemRepository.findByEmpreendedorIdOrderByCriadoEmAscIdAsc(empreendedorId)
                .stream()
                .map(MensagemModeracaoResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MensagemResumoResponse> listarResumo() {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário não autenticado."));

        List<MensagemModeracao> mensagens = principal.isAdmin()
                ? mensagemRepository.findRecentesComEmpreendedor()
                : mensagemRepository.findRecentesDoUsuario(principal.getId());

        Map<Long, MensagemResumoResponse> maisRecentePorNegocio = new LinkedHashMap<>();
        for (MensagemModeracao m : mensagens) {
            Long empId = m.getEmpreendedor().getId();
            maisRecentePorNegocio.putIfAbsent(empId, MensagemResumoResponse.fromEntity(m));
        }

        return new ArrayList<>(maisRecentePorNegocio.values());
    }

    @Transactional
    public MensagemModeracaoResponse enviar(Long empreendedorId, MensagemModeracaoRequest request) {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário não autenticado."));

        Empreendedor empreendedor = empreendedorRepository.buscarPorIdComUsuario(empreendedorId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));

        validarAcesso(empreendedor);

        Usuario autor = usuarioRepository.findById(principal.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário autenticado não encontrado."));

        MensagemModeracao msg = new MensagemModeracao();
        msg.setEmpreendedor(empreendedor);
        msg.setAutor(autor);
        msg.setAutorNome(autor.getNome());
        msg.setAutorAdmin(principal.isAdmin());
        msg.setConteudo(request.conteudo().trim());

        MensagemModeracao salva = mensagemRepository.save(msg);
        return MensagemModeracaoResponse.fromEntity(salva);
    }

    private void validarAcesso(Empreendedor empreendedor) {
        Long donoId = empreendedor.getUsuario() != null ? empreendedor.getUsuario().getId() : null;
        if (!contextoAutenticacao.podeGerenciar(donoId)) {
            throw new AcessoNegadoException("Você não tem permissão para acessar as mensagens desta solicitação.");
        }
    }
}
