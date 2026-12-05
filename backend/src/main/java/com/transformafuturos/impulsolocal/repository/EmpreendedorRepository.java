package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.Empreendedor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmpreendedorRepository extends JpaRepository<Empreendedor, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    @Query("""
            SELECT e FROM Empreendedor e
            LEFT JOIN FETCH e.usuario
            WHERE (:ramo IS NULL OR LOWER(e.ramoAtuacao) LIKE LOWER(CONCAT('%', :ramo, '%')))
              AND (:localizacao IS NULL OR LOWER(e.localizacao) LIKE LOWER(CONCAT('%', :localizacao, '%')))
            ORDER BY e.id DESC
            """)
    List<Empreendedor> buscarComFiltros(
            @Param("ramo") String ramo,
            @Param("localizacao") String localizacao
    );

    @Query("""
            SELECT e FROM Empreendedor e
            LEFT JOIN FETCH e.usuario
            WHERE e.id = :id
            """)
    Optional<Empreendedor> buscarPorIdComUsuario(@Param("id") Long id);
}
