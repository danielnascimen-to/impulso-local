package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.Servico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ServicoRepository extends JpaRepository<Servico, Long> {

    @Query("""
            SELECT s FROM Servico s
            JOIN FETCH s.empreendedor e
            WHERE (:categoria IS NULL OR LOWER(s.categoria) LIKE LOWER(CONCAT('%', :categoria, '%')))
              AND (:empreendedorId IS NULL OR e.id = :empreendedorId)
            ORDER BY s.id DESC
            """)
    List<Servico> buscarComFiltros(
            @Param("categoria") String categoria,
            @Param("empreendedorId") Long empreendedorId
    );

    @Query("""
            SELECT s FROM Servico s
            JOIN FETCH s.empreendedor e
            LEFT JOIN FETCH e.usuario
            WHERE s.id = :id
            """)
    Optional<Servico> buscarPorIdComEmpreendedor(@Param("id") Long id);
}
