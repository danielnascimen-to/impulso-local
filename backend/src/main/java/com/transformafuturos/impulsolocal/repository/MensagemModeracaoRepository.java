package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.MensagemModeracao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MensagemModeracaoRepository extends JpaRepository<MensagemModeracao, Long> {

    List<MensagemModeracao> findByEmpreendedorIdOrderByCriadoEmAscIdAsc(Long empreendedorId);

    @Query("""
            SELECT m FROM MensagemModeracao m
            JOIN FETCH m.empreendedor e
            WHERE m.id IN (
                SELECT MAX(m2.id) FROM MensagemModeracao m2
                GROUP BY m2.empreendedor.id
            )
            ORDER BY m.id DESC
            """)
    List<MensagemModeracao> findUltimasMensagensAdmin();

    @Query("""
            SELECT m FROM MensagemModeracao m
            JOIN FETCH m.empreendedor e
            WHERE e.usuario.id = :usuarioId
              AND m.id IN (
                SELECT MAX(m2.id) FROM MensagemModeracao m2
                WHERE m2.empreendedor.usuario.id = :usuarioId
                GROUP BY m2.empreendedor.id
            )
            ORDER BY m.id DESC
            """)
    List<MensagemModeracao> findUltimasMensagensDoUsuario(@Param("usuarioId") Long usuarioId);
}
