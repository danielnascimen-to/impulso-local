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
            ORDER BY m.criadoEm DESC, m.id DESC
            """)
    List<MensagemSuporte> listarPorStatus(@Param("status") String status);
}
