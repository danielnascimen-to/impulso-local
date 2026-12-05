package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.Curso;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CursoRepository extends JpaRepository<Curso, Long> {

    @Query("""
            SELECT c FROM Curso c
            WHERE (:categoria IS NULL OR LOWER(c.categoria) LIKE LOWER(CONCAT('%', :categoria, '%')))
              AND (:busca IS NULL
                   OR LOWER(c.titulo) LIKE LOWER(CONCAT('%', :busca, '%'))
                   OR LOWER(c.instrutor) LIKE LOWER(CONCAT('%', :busca, '%'))
                   OR LOWER(c.descricao) LIKE LOWER(CONCAT('%', :busca, '%')))
            """)
    Page<Curso> buscarComFiltros(
            @Param("categoria") String categoria,
            @Param("busca") String busca,
            Pageable pageable
    );
}
