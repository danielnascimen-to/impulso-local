package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.DenunciaServico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DenunciaServicoRepository extends JpaRepository<DenunciaServico, Long> {

    @Query("""
            SELECT d FROM DenunciaServico d
            JOIN FETCH d.servico s
            JOIN FETCH s.empreendedor e
            LEFT JOIN FETCH d.usuario u
            WHERE (:status IS NULL OR d.status = :status)
            ORDER BY d.criadoEm DESC
            """)
    List<DenunciaServico> listarComDetalhes(@Param("status") String status);

    boolean existsByServicoIdAndUsuarioIdAndStatus(Long servicoId, Long usuarioId, String status);
}
