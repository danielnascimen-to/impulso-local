package com.vizin.dto;

import com.vizin.model.DenunciaServico;
import com.vizin.model.Empreendedor;
import com.vizin.model.Servico;

import java.time.LocalDateTime;

public record DenunciaServicoResponse(
        Long id,
        Long servicoId,
        String servicoTitulo,
        String servicoCategoria,
        Long empreendedorId,
        String nomeNegocio,
        String denuncianteNome,
        String motivo,
        String detalhes,
        String status,
        LocalDateTime criadoEm
) {
    public static DenunciaServicoResponse fromEntity(DenunciaServico d) {
        Servico s = d.getServico();
        Empreendedor e = s.getEmpreendedor();
        String autor = d.getUsuario() != null ? d.getUsuario().getNome() : "Usuário";

        return new DenunciaServicoResponse(
                d.getId(),
                s.getId(),
                s.getTitulo(),
                s.getCategoria(),
                e.getId(),
                e.getNomeNegocio(),
                autor,
                d.getMotivo(),
                d.getDetalhes(),
                d.getStatus(),
                d.getCriadoEm()
        );
    }
}
