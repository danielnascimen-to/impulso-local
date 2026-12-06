package com.vizin.service;

import com.vizin.dto.AvaliacaoItemResponse;
import com.vizin.dto.AvaliacaoRequest;
import com.vizin.dto.AvaliacaoResumoResponse;
import com.vizin.dto.AvaliacoesListaResponse;
import com.vizin.enums.StatusModeracao;
import com.vizin.exception.AcessoNegadoException;
import com.vizin.exception.CredenciaisInvalidasException;
import com.vizin.exception.RecursoNaoEncontradoException;
import com.vizin.model.Avaliacao;
import com.vizin.model.Empreendedor;
import com.vizin.model.Servico;
import com.vizin.model.Usuario;
import com.vizin.repository.AvaliacaoRepository;
import com.vizin.repository.EmpreendedorRepository;
import com.vizin.repository.ServicoRepository;
import com.vizin.repository.UsuarioRepository;
import com.vizin.security.ContextoAutenticacao;
import com.vizin.security.UsuarioPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AvaliacaoService {

    private final AvaliacaoRepository avaliacaoRepository;
    private final EmpreendedorRepository empreendedorRepository;
    private final ServicoRepository servicoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ContextoAutenticacao contextoAutenticacao;
    private final NotificacaoService notificacaoService;

    public AvaliacaoService(
            AvaliacaoRepository avaliacaoRepository,
            EmpreendedorRepository empreendedorRepository,
            ServicoRepository servicoRepository,
            UsuarioRepository usuarioRepository,
            ContextoAutenticacao contextoAutenticacao,
            NotificacaoService notificacaoService
    ) {
        this.avaliacaoRepository = avaliacaoRepository;
        this.empreendedorRepository = empreendedorRepository;
        this.servicoRepository = servicoRepository;
        this.usuarioRepository = usuarioRepository;
        this.contextoAutenticacao = contextoAutenticacao;
        this.notificacaoService = notificacaoService;
    }

    @Transactional(readOnly = true)
    public Map<Long, AvaliacaoResumoResponse> listarResumos(String tipoBruto, List<Long> ids) {
        String tipo = normalizarTipo(tipoBruto);
        boolean vazio = ids == null || ids.isEmpty();
        List<Long> listaIds = vazio ? List.of(-1L) : ids;

        Map<Long, AvaliacaoResumoResponse> mapa = new LinkedHashMap<>();
        for (Object[] row : avaliacaoRepository.calcularResumos(tipo, vazio, listaIds)) {
            Long alvoId = ((Number) row[0]).longValue();
            double mediaBruta = row[1] != null ? ((Number) row[1]).doubleValue() : 0.0;
            long total = row[2] != null ? ((Number) row[2]).longValue() : 0L;
            double media = BigDecimal.valueOf(mediaBruta).setScale(1, RoundingMode.HALF_UP).doubleValue();
            mapa.put(alvoId, new AvaliacaoResumoResponse(alvoId, media, total));
        }
        return mapa;
    }

    @Transactional(readOnly = true)
    public AvaliacoesListaResponse listarPorAlvo(String tipoBruto, Long alvoId) {
        String tipo = normalizarTipo(tipoBruto);
        validarAlvoExiste(tipo, alvoId);

        Optional<UsuarioPrincipal> optUser = contextoAutenticacao.obterUsuarioLogado();
        Long userId = optUser.map(UsuarioPrincipal::getId).orElse(null);
        boolean isAdmin = optUser.map(UsuarioPrincipal::isAdmin).orElse(false);

        List<Avaliacao> lista = avaliacaoRepository.findByTipoAlvoAndAlvoIdOrderByAtualizadoEmDescIdDesc(tipo, alvoId);

        double soma = lista.stream().mapToInt(Avaliacao::getNota).sum();
        long total = lista.size();
        double media = total == 0
                ? 0.0
                : BigDecimal.valueOf(soma / total).setScale(1, RoundingMode.HALF_UP).doubleValue();

        AvaliacaoItemResponse minha = null;
        List<AvaliacaoItemResponse> itens = lista.stream()
                .map(a -> AvaliacaoItemResponse.fromEntity(a, userId, isAdmin))
                .toList();

        if (userId != null) {
            minha = itens.stream()
                    .filter(i -> userId.equals(i.usuarioId()))
                    .findFirst()
                    .orElse(null);
        }

        return new AvaliacoesListaResponse(tipo, alvoId, media, total, minha, itens);
    }

    @Transactional
    public AvaliacoesListaResponse avaliar(String tipoBruto, Long alvoId, AvaliacaoRequest request) {
        String tipo = normalizarTipo(tipoBruto);
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Faça login para avaliar e comentar."));

        AlvoInfo alvo = validarAlvoExiste(tipo, alvoId);
        if (alvo.donoId() != null && alvo.donoId().equals(principal.getId())) {
            throw new AcessoNegadoException("Você não pode avaliar o próprio negócio ou serviço.");
        }

        Usuario usuario = usuarioRepository.findById(principal.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));

        Optional<Avaliacao> existente = avaliacaoRepository
                .findByTipoAlvoAndAlvoIdAndUsuarioId(tipo, alvoId, principal.getId());

        boolean novaAvaliacao = existente.isEmpty();
        Avaliacao entity = existente.orElseGet(Avaliacao::new);
        entity.setTipoAlvo(tipo);
        entity.setAlvoId(alvoId);
        entity.setUsuarioId(usuario.getId());
        entity.setAutorNome(usuario.getNome());
        entity.setNota(request.nota());
        entity.setComentario(request.comentario().trim());

        avaliacaoRepository.save(entity);

        if (novaAvaliacao && alvo.donoId() != null) {
            String estrelas = "★".repeat(request.nota()) + "☆".repeat(5 - request.nota());
            notificacaoService.notificarUsuario(
                    alvo.donoId(),
                    "SISTEMA",
                    "Nova avaliação (" + estrelas + ") • " + alvo.titulo(),
                    usuario.getNome() + ": \"" + entity.getComentario() + "\"",
                    tipo.equals("EMPREENDEDOR") ? "mural" : "servicos",
                    null,
                    alvoId
            );
        }

        return listarPorAlvo(tipo, alvoId);
    }

    @Transactional
    public void deletar(Long id) {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário não autenticado."));

        Avaliacao entity = avaliacaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Avaliação não encontrada."));

        boolean podeExcluir = principal.isAdmin()
                || (entity.getUsuarioId() != null && entity.getUsuarioId().equals(principal.getId()));

        if (!podeExcluir) {
            throw new AcessoNegadoException("Você não tem permissão para remover esta avaliação.");
        }

        avaliacaoRepository.delete(entity);
    }

    private String normalizarTipo(String tipoBruto) {
        if (tipoBruto == null) {
            throw new IllegalArgumentException("Tipo de avaliação inválido.");
        }
        String upper = tipoBruto.trim().toUpperCase();
        if (upper.equals("EMPREENDEDORES") || upper.equals("EMPREENDEDOR")) return "EMPREENDEDOR";
        if (upper.equals("SERVICOS") || upper.equals("SERVICO")) return "SERVICO";
        throw new IllegalArgumentException("Tipo de avaliação inválido. Use EMPREENDEDOR ou SERVICO.");
    }

    private AlvoInfo validarAlvoExiste(String tipo, Long alvoId) {
        if ("EMPREENDEDOR".equals(tipo)) {
            Empreendedor emp = empreendedorRepository.buscarPorIdComUsuario(alvoId)
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Empreendedor não encontrado."));
            if (emp.getStatus() != StatusModeracao.APROVADO) {
                throw new RecursoNaoEncontradoException("Empreendedor não encontrado.");
            }
            Long donoId = emp.getUsuario() != null ? emp.getUsuario().getId() : null;
            return new AlvoInfo(emp.getNomeNegocio(), donoId);
        }

        Servico srv = servicoRepository.buscarPorIdComEmpreendedor(alvoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Serviço não encontrado."));
        Empreendedor emp = srv.getEmpreendedor();
        if (emp.getStatus() != StatusModeracao.APROVADO) {
            throw new RecursoNaoEncontradoException("Serviço não encontrado.");
        }
        Long donoId = emp.getUsuario() != null ? emp.getUsuario().getId() : null;
        return new AlvoInfo(srv.getTitulo(), donoId);
    }

    private record AlvoInfo(String titulo, Long donoId) {
    }
}
