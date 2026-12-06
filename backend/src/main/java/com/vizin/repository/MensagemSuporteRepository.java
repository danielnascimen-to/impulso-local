package com.vizin.repository;

import com.vizin.model.MensagemSuporte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MensagemSuporteRepository extends JpaRepository<MensagemSuporte, Long> {

    @Query("""
            SELECT m FROM MensagemSuporte m
            WHERE (:status IS NULL OR m.status = :status)
              AND (
                :busca IS NULL
                OR LOWER(m.nome) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(m.email) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(m.assunto) LIKE LOWER(CONCAT('%', :busca, '%'))
                OR LOWER(m.mensagem) LIKE LOWER(CONCAT('%', :busca, '%'))
              )
            ORDER BY m.criadoEm DESC, m.id DESC
            """)
    List<MensagemSuporte> listarPorFiltros(@Param("status") String status, @Param("busca") String busca);
}
