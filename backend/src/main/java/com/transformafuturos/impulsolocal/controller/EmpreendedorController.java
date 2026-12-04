package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.EmpreendedorRequest;
import com.transformafuturos.impulsolocal.dto.EmpreendedorResponse;
import com.transformafuturos.impulsolocal.service.EmpreendedorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/empreendedores")
public class EmpreendedorController {

    private final EmpreendedorService service;

    public EmpreendedorController(EmpreendedorService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<EmpreendedorResponse>> listar(
            @RequestParam(required = false) String ramo,
            @RequestParam(required = false) String localizacao
    ) {
        return ResponseEntity.ok(service.listar(ramo, localizacao));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmpreendedorResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<EmpreendedorResponse> criar(@Valid @RequestBody EmpreendedorRequest request) {
        EmpreendedorResponse criado = service.criar(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(criado.id())
                .toUri();
        return ResponseEntity.created(location).body(criado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmpreendedorResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody EmpreendedorRequest request
    ) {
        return ResponseEntity.ok(service.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
