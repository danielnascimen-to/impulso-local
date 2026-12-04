package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.Curso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CursoRepository extends JpaRepository<Curso, Long> {

    @Query("""
            SELECT c FROM Curso c
            WHERE (:categoria IS NULL OR LOWER(c.categoria) LIKE LOWER(CONCAT('%', :categoria, '%')))
              AND (:busca IS NULL
                   OR LOWER(c.titulo) LIKE LOWER(CONCAT('%', :busca, '%'))
                   OR LOWER(c.instrutor) LIKE LOWER(CONCAT('%', :busca, '%')))
            ORDER BY c.id DESC
            """)
    List<Curso> buscarComFiltros(
            @Param("categoria") String categoria,
            @Param("busca") String busca
    );
}
