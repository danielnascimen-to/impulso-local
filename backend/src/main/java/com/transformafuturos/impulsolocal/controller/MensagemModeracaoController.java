package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.MensagemModeracaoRequest;
import com.transformafuturos.impulsolocal.dto.MensagemModeracaoResponse;
import com.transformafuturos.impulsolocal.service.MensagemModeracaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/empreendedores/{empreendedorId}/mensagens")
public class MensagemModeracaoController {

    private final MensagemModeracaoService service;

    public MensagemModeracaoController(MensagemModeracaoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MensagemModeracaoResponse>> listar(@PathVariable Long empreendedorId) {
        return ResponseEntity.ok(service.listar(empreendedorId));
    }

    @PostMapping
    public ResponseEntity<MensagemModeracaoResponse> enviar(
            @PathVariable Long empreendedorId,
            @Valid @RequestBody MensagemModeracaoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.enviar(empreendedorId, request));
    }
}
