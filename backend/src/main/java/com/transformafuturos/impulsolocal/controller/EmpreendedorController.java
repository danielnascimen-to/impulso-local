package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.EmpreendedorRequest;
import com.transformafuturos.impulsolocal.dto.EmpreendedorResponse;
import com.transformafuturos.impulsolocal.dto.PaginaResponse;
import com.transformafuturos.impulsolocal.enums.TipoAtendimento;
import com.transformafuturos.impulsolocal.service.EmpreendedorService;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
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

@RestController
@RequestMapping("/api/empreendedores")
public class EmpreendedorController {

    private final EmpreendedorService service;

    public EmpreendedorController(EmpreendedorService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<PaginaResponse<EmpreendedorResponse>> listar(
            @RequestParam(required = false) String ramo,
            @RequestParam(required = false) String localizacao,
            @RequestParam(required = false) TipoAtendimento tipoAtendimento,
            @RequestParam(required = false) String busca,
            @ParameterObject Pageable pageable
    ) {
        return ResponseEntity.ok(service.listarPublicos(ramo, localizacao, tipoAtendimento, busca, pageable));
    }

    @GetMapping("/meus")
    public ResponseEntity<PaginaResponse<EmpreendedorResponse>> listarMeus(
            @ParameterObject Pageable pageable
    ) {
        return ResponseEntity.ok(service.listarMeus(pageable));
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
