package com.vizin.controller;

import com.vizin.dto.AvaliacaoRequest;
import com.vizin.dto.AvaliacaoResumoResponse;
import com.vizin.dto.AvaliacoesListaResponse;
import com.vizin.service.AvaliacaoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/avaliacoes")
public class AvaliacaoController {

    private final AvaliacaoService service;

    public AvaliacaoController(AvaliacaoService service) {
        this.service = service;
    }

    @GetMapping("/resumos")
    public ResponseEntity<Map<Long, AvaliacaoResumoResponse>> listarResumos(
            @RequestParam("tipo") String tipo,
            @RequestParam(value = "ids", required = false) List<Long> ids
    ) {
        return ResponseEntity.ok(service.listarResumos(tipo, ids));
    }

    @GetMapping("/{tipo}/{alvoId}")
    public ResponseEntity<AvaliacoesListaResponse> listar(
            @PathVariable("tipo") String tipo,
            @PathVariable("alvoId") Long alvoId
    ) {
        return ResponseEntity.ok(service.listarPorAlvo(tipo, alvoId));
    }

    @PostMapping("/{tipo}/{alvoId}")
    public ResponseEntity<AvaliacoesListaResponse> avaliar(
            @PathVariable("tipo") String tipo,
            @PathVariable("alvoId") Long alvoId,
            @Valid @RequestBody AvaliacaoRequest request
    ) {
        return ResponseEntity.ok(service.avaliar(tipo, alvoId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable("id") Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
