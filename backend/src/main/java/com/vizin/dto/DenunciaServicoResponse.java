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
        Empreendedor e = s != null ? s.getEmpreendedor() : null;
        String autor = d.getUsuario() != null ? d.getUsuario().getNome() : "Usuário";

        Long servicoId = s != null ? s.getId() : null;
        String titulo = s != null
                ? s.getTitulo()
                : (d.getServicoTituloSnapshot() != null ? d.getServicoTituloSnapshot() : "Serviço removido");
        String categoria = s != null
                ? s.getCategoria()
                : (d.getServicoCategoriaSnapshot() != null ? d.getServicoCategoriaSnapshot() : "-");
        Long empId = e != null ? e.getId() : d.getEmpreendedorIdSnapshot();
        String nomeNegocio = e != null
                ? e.getNomeNegocio()
                : (d.getNomeNegocioSnapshot() != null ? d.getNomeNegocioSnapshot() : "-");

        return new DenunciaServicoResponse(
                d.getId(),
                servicoId,
                titulo,
                categoria,
                empId,
                nomeNegocio,
                autor,
                d.getMotivo(),
                d.getDetalhes(),
                d.getStatus(),
                d.getCriadoEm()
        );
    }
}
