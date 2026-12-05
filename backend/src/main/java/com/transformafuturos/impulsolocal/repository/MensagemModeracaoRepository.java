package com.transformafuturos.impulsolocal.repository;

import com.transformafuturos.impulsolocal.model.MensagemModeracao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MensagemModeracaoRepository extends JpaRepository<MensagemModeracao, Long> {

    List<MensagemModeracao> findByEmpreendedorIdOrderByCriadoEmAscIdAsc(Long empreendedorId);
}
