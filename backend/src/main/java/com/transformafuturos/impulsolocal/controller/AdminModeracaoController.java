package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.EmpreendedorResponse;
import com.transformafuturos.impulsolocal.dto.ModeracaoEmpreendedorRequest;
import com.transformafuturos.impulsolocal.dto.PaginaResponse;
import com.transformafuturos.impulsolocal.enums.StatusModeracao;
import com.transformafuturos.impulsolocal.service.EmpreendedorService;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/empreendedores")
public class AdminModeracaoController {

    private final EmpreendedorService service;

    public AdminModeracaoController(EmpreendedorService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<PaginaResponse<EmpreendedorResponse>> listarFila(
            @RequestParam(required = false) StatusModeracao status,
            @RequestParam(required = false) String busca,
            @ParameterObject Pageable pageable
    ) {
        return ResponseEntity.ok(service.listarParaAdmin(status, busca, pageable));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<EmpreendedorResponse> moderar(
            @PathVariable Long id,
            @Valid @RequestBody ModeracaoEmpreendedorRequest request
    ) {
        return ResponseEntity.ok(service.moderar(id, request));
    }
}
