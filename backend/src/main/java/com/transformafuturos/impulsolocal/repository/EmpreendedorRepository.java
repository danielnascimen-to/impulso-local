package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.enums.StatusModeracao;
import com.transformafuturos.impulsolocal.enums.TipoAtendimento;
import com.transformafuturos.impulsolocal.model.Empreendedor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EmpreendedorRepository extends JpaRepository<Empreendedor, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    @Query(
            value = """
                    SELECT e FROM Empreendedor e
                    LEFT JOIN FETCH e.usuario
                    WHERE e.status = :status
                      AND (:ramo IS NULL OR LOWER(e.ramoAtuacao) LIKE LOWER(CONCAT('%', :ramo, '%')))
                      AND (:localizacao IS NULL OR LOWER(e.localizacao) LIKE LOWER(CONCAT('%', :localizacao, '%')))
                      AND (:tipoAtendimento IS NULL OR e.tipoAtendimento = :tipoAtendimento)
                      AND (:busca IS NULL
                           OR LOWER(e.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.nomeNegocio) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.ramoAtuacao) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.localizacao) LIKE LOWER(CONCAT('%', :busca, '%')))
                    """,
            countQuery = """
                    SELECT COUNT(e) FROM Empreendedor e
                    WHERE e.status = :status
                      AND (:ramo IS NULL OR LOWER(e.ramoAtuacao) LIKE LOWER(CONCAT('%', :ramo, '%')))
                      AND (:localizacao IS NULL OR LOWER(e.localizacao) LIKE LOWER(CONCAT('%', :localizacao, '%')))
                      AND (:tipoAtendimento IS NULL OR e.tipoAtendimento = :tipoAtendimento)
                      AND (:busca IS NULL
                           OR LOWER(e.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.nomeNegocio) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.ramoAtuacao) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.localizacao) LIKE LOWER(CONCAT('%', :busca, '%')))
                    """
    )
    Page<Empreendedor> buscarPorStatusEFiltros(
            @Param("status") StatusModeracao status,
            @Param("ramo") String ramo,
            @Param("localizacao") String localizacao,
            @Param("tipoAtendimento") TipoAtendimento tipoAtendimento,
            @Param("busca") String busca,
            Pageable pageable
    );

    @Query(
            value = """
                    SELECT e FROM Empreendedor e
                    LEFT JOIN FETCH e.usuario u
                    WHERE u.id = :usuarioId
                    """,
            countQuery = """
                    SELECT COUNT(e) FROM Empreendedor e
                    WHERE e.usuario.id = :usuarioId
                    """
    )
    Page<Empreendedor> buscarPorUsuarioId(
            @Param("usuarioId") Long usuarioId,
            Pageable pageable
    );

    @Query(
            value = """
                    SELECT e FROM Empreendedor e
                    LEFT JOIN FETCH e.usuario
                    WHERE (:status IS NULL OR e.status = :status)
                      AND (:busca IS NULL
                           OR LOWER(e.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.nomeNegocio) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.email) LIKE LOWER(CONCAT('%', :busca, '%')))
                    """,
            countQuery = """
                    SELECT COUNT(e) FROM Empreendedor e
                    WHERE (:status IS NULL OR e.status = :status)
                      AND (:busca IS NULL
                           OR LOWER(e.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.nomeNegocio) LIKE LOWER(CONCAT('%', :busca, '%'))
                           OR LOWER(e.email) LIKE LOWER(CONCAT('%', :busca, '%')))
                    """
    )
    Page<Empreendedor> buscarParaAdmin(
            @Param("status") StatusModeracao status,
            @Param("busca") String busca,
            Pageable pageable
    );

    @Query("""
            SELECT e FROM Empreendedor e
            LEFT JOIN FETCH e.usuario
            WHERE e.id = :id
            """)
    Optional<Empreendedor> buscarPorIdComUsuario(@Param("id") Long id);
}
