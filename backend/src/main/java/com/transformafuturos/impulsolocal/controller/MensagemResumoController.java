package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.MensagemResumoResponse;
import com.transformafuturos.impulsolocal.service.MensagemModeracaoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/mensagens-moderacao")
public class MensagemResumoController {

    private final MensagemModeracaoService service;

    public MensagemResumoController(MensagemModeracaoService service) {
        this.service = service;
    }

    @GetMapping("/resumo")
    public ResponseEntity<List<MensagemResumoResponse>> listarResumo() {
        return ResponseEntity.ok(service.listarResumo());
    }
}
