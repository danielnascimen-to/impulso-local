package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.DenunciaServicoRequest;
import com.transformafuturos.impulsolocal.dto.DenunciaServicoResponse;
import com.transformafuturos.impulsolocal.service.DenunciaServicoService;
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
public class DenunciaServicoController {

    private final DenunciaServicoService service;

    public DenunciaServicoController(DenunciaServicoService service) {
        this.service = service;
    }

    @PostMapping("/api/servicos/{servicoId}/denuncias")
    public ResponseEntity<DenunciaServicoResponse> denunciar(
            @PathVariable Long servicoId,
            @Valid @RequestBody DenunciaServicoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(servicoId, request));
    }

    @GetMapping("/api/admin/denuncias-servicos")
    public ResponseEntity<List<DenunciaServicoResponse>> listarParaAdmin(
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(service.listarParaAdmin(status));
    }

    @PatchMapping("/api/admin/denuncias-servicos/{id}/status")
    public ResponseEntity<DenunciaServicoResponse> atualizarStatus(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String status = body != null ? body.get("status") : "DESCARTADA";
        return ResponseEntity.ok(service.atualizarStatus(id, status));
    }
}
