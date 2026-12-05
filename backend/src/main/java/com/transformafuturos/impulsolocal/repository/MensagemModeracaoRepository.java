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
            ORDER BY m.id DESC
            """)
    List<MensagemModeracao> findRecentesComEmpreendedor();

    @Query("""
            SELECT m FROM MensagemModeracao m
            JOIN FETCH m.empreendedor e
            JOIN e.usuario u
            WHERE u.id = :usuarioId
            ORDER BY m.id DESC
            """)
    List<MensagemModeracao> findRecentesDoUsuario(@Param("usuarioId") Long usuarioId);
}
