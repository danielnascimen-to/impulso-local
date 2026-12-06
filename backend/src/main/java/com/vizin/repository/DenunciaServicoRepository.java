package com.vizin.repository;

import com.vizin.model.DenunciaServico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DenunciaServicoRepository extends JpaRepository<DenunciaServico, Long> {

    @Query("""
            SELECT d FROM DenunciaServico d
            LEFT JOIN FETCH d.servico s
            LEFT JOIN FETCH s.empreendedor e
            LEFT JOIN FETCH d.usuario u
            WHERE (:status IS NULL OR d.status = :status)
              AND (
                :busca IS NULL
                OR LOWER(COALESCE(s.titulo, d.servicoTituloSnapshot, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(COALESCE(e.nomeNegocio, d.nomeNegocioSnapshot, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(COALESCE(s.categoria, d.servicoCategoriaSnapshot, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(COALESCE(u.nome, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(d.motivo) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(COALESCE(d.detalhes, '')) LIKE LOWER(CONCAT('%', :busca, '%'))
              )
            ORDER BY d.criadoEm DESC, d.id DESC
            """)
    List<DenunciaServico> listarComDetalhes(@Param("status") String status, @Param("busca") String busca);

    boolean existsByServicoIdAndUsuarioIdAndStatus(Long servicoId, Long usuarioId, String status);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE DenunciaServico d
            SET d.status = CASE WHEN d.status = 'ABERTA' THEN 'RESOLVIDA' ELSE d.status END,
                d.servicoTituloSnapshot = COALESCE(d.servicoTituloSnapshot, :titulo),
                d.servicoCategoriaSnapshot = COALESCE(d.servicoCategoriaSnapshot, :categoria),
                d.nomeNegocioSnapshot = COALESCE(d.nomeNegocioSnapshot, :nomeNegocio),
                d.empreendedorIdSnapshot = COALESCE(d.empreendedorIdSnapshot, :empreendedorId),
                d.servico = NULL
            WHERE d.servico.id = :servicoId
            """)
    int desvincularEResolverPorServico(
            @Param("servicoId") Long servicoId,
            @Param("titulo") String titulo,
            @Param("categoria") String categoria,
            @Param("nomeNegocio") String nomeNegocio,
            @Param("empreendedorId") Long empreendedorId
    );
}
