package com.vizin.dto;

import com.vizin.model.MensagemSuporte;

import java.time.LocalDateTime;

public record SuporteResponse(
        Long id,
        Long usuarioId,
        String nome,
        String email,
        String assunto,
        String mensagem,
        String status,
        LocalDateTime criadoEm
) {
    public static SuporteResponse fromEntity(MensagemSuporte m) {
        return new SuporteResponse(
                m.getId(),
                m.getUsuarioId(),
                m.getNome(),
                m.getEmail(),
                m.getAssunto(),
                m.getMensagem(),
                m.getStatus(),
                m.getCriadoEm()
        );
    }
}
