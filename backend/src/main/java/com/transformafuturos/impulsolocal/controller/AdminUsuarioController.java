package com.transformafuturos.impulsolocal.controller;

import com.transformafuturos.impulsolocal.dto.AlterarRoleUsuarioRequest;
import com.transformafuturos.impulsolocal.dto.PaginaResponse;
import com.transformafuturos.impulsolocal.dto.UsuarioAdminResponse;
import com.transformafuturos.impulsolocal.model.Role;
import com.transformafuturos.impulsolocal.service.UsuarioAdminService;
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
@RequestMapping("/api/admin/usuarios")
public class AdminUsuarioController {

    private final UsuarioAdminService service;

    public AdminUsuarioController(UsuarioAdminService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<PaginaResponse<UsuarioAdminResponse>> listar(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) String busca,
            @ParameterObject Pageable pageable
    ) {
        return ResponseEntity.ok(service.listarParaAdmin(role, busca, pageable));
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<UsuarioAdminResponse> alterarRole(
            @PathVariable Long id,
            @Valid @RequestBody AlterarRoleUsuarioRequest request
    ) {
        return ResponseEntity.ok(service.alterarRole(id, request));
    }
}
