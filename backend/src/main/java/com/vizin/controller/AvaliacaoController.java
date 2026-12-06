package com.vizin.controller;

import com.vizin.dto.AvaliacaoRequest;
import com.vizin.dto.AvaliacaoResumoResponse;
import com.vizin.dto.AvaliacoesListaResponse;
import com.vizin.dto.DecisaoExclusaoAvaliacaoRequest;
import com.vizin.dto.SolicitacaoExclusaoAvaliacaoRequest;
import com.vizin.dto.SolicitacaoExclusaoAvaliacaoResponse;
import com.vizin.service.AvaliacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class AvaliacaoController {

    private final AvaliacaoService service;

    public AvaliacaoController(AvaliacaoService service) {
        this.service = service;
    }

    @GetMapping("/api/avaliacoes/resumos")
    public ResponseEntity<Map<Long, AvaliacaoResumoResponse>> listarResumos(
            @RequestParam("tipo") String tipo,
            @RequestParam(value = "ids", required = false) List<Long> ids
    ) {
        return ResponseEntity.ok(service.listarResumos(tipo, ids));
    }

    @GetMapping("/api/avaliacoes/{tipo}/{alvoId}")
    public ResponseEntity<AvaliacoesListaResponse> listar(
            @PathVariable("tipo") String tipo,
            @PathVariable("alvoId") Long alvoId
    ) {
        return ResponseEntity.ok(service.listarPorAlvo(tipo, alvoId));
    }

    @PostMapping("/api/avaliacoes/{tipo}/{alvoId}")
    public ResponseEntity<AvaliacoesListaResponse> avaliar(
            @PathVariable("tipo") String tipo,
            @PathVariable("alvoId") Long alvoId,
            @Valid @RequestBody AvaliacaoRequest request
    ) {
        return ResponseEntity.ok(service.avaliar(tipo, alvoId, request));
    }

    @PostMapping("/api/avaliacoes/{id}/solicitar-exclusao")
    public ResponseEntity<SolicitacaoExclusaoAvaliacaoResponse> solicitarExclusao(
            @PathVariable("id") Long id,
            @Valid @RequestBody SolicitacaoExclusaoAvaliacaoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.solicitarExclusao(id, request));
    }

    @DeleteMapping("/api/avaliacoes/{id}")
    public ResponseEntity<Void> deletar(@PathVariable("id") Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/avaliacoes/exclusoes")
    public ResponseEntity<List<SolicitacaoExclusaoAvaliacaoResponse>> listarExclusoesAdmin(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "busca", required = false) String busca
    ) {
        return ResponseEntity.ok(service.listarSolicitacoesExclusaoAdmin(status, busca));
    }

    @PatchMapping("/api/admin/avaliacoes/exclusoes/{id}")
    public ResponseEntity<SolicitacaoExclusaoAvaliacaoResponse> decidirExclusaoAdmin(
            @PathVariable("id") Long id,
            @Valid @RequestBody DecisaoExclusaoAvaliacaoRequest request
    ) {
        return ResponseEntity.ok(service.decidirSolicitacaoExclusao(id, request));
    }
}
