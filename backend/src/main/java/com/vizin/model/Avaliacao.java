package com.vizin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "avaliacoes")
public class Avaliacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tipo_alvo", nullable = false, length = 20)
    private String tipoAlvo;

    @Column(name = "alvo_id", nullable = false)
    private Long alvoId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "autor_nome", nullable = false, length = 120)
    private String autorNome;

    @Column(nullable = false)
    private Integer nota;

    @Column(nullable = false, length = 600)
    private String comentario;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;

    public Avaliacao() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime agora = LocalDateTime.now();
        if (this.criadoEm == null) this.criadoEm = agora;
        if (this.atualizadoEm == null) this.atualizadoEm = agora;
    }

    @PreUpdate
    protected void onUpdate() {
        this.atualizadoEm = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTipoAlvo() {
        return tipoAlvo;
    }

    public void setTipoAlvo(String tipoAlvo) {
        this.tipoAlvo = tipoAlvo;
    }

    public Long getAlvoId() {
        return alvoId;
    }

    public void setAlvoId(Long alvoId) {
        this.alvoId = alvoId;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public String getAutorNome() {
        return autorNome;
    }

    public void setAutorNome(String autorNome) {
        this.autorNome = autorNome;
    }

    public Integer getNota() {
        return nota;
    }

    public void setNota(Integer nota) {
        this.nota = nota;
    }

    public String getComentario() {
        return comentario;
    }

    public void setComentario(String comentario) {
        this.comentario = comentario;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }

    public LocalDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}
