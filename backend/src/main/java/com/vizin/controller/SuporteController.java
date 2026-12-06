package com.vizin.controller;

import com.vizin.dto.SuporteRequest;
import com.vizin.dto.SuporteResponse;
import com.vizin.service.SuporteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
public class SuporteController {

    private final SuporteService service;

    public SuporteController(SuporteService service) {
        this.service = service;
    }

    @PostMapping("/api/suporte")
    public ResponseEntity<SuporteResponse> enviar(@Valid @RequestBody SuporteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(request));
    }

    @GetMapping("/api/admin/suporte")
    public ResponseEntity<List<SuporteResponse>> listarParaAdmin(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String busca
    ) {
        return ResponseEntity.ok(service.listarParaAdmin(status, busca));
    }

    @PatchMapping("/api/admin/suporte/{id}/status")
    public ResponseEntity<SuporteResponse> atualizarStatus(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String status = body != null ? body.get("status") : "RESPONDIDA";
        return ResponseEntity.ok(service.atualizarStatus(id, status));
    }
}
