package com.vizin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "denuncias_servico")
public class DenunciaServico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "servico_id")
    private Servico servico;

    @Column(name = "servico_titulo_snapshot", length = 120)
    private String servicoTituloSnapshot;

    @Column(name = "servico_categoria_snapshot", length = 80)
    private String servicoCategoriaSnapshot;

    @Column(name = "nome_negocio_snapshot", length = 120)
    private String nomeNegocioSnapshot;

    @Column(name = "empreendedor_id_snapshot")
    private Long empreendedorIdSnapshot;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(nullable = false, length = 80)
    private String motivo;

    @Column(length = 500)
    private String detalhes;

    @Column(nullable = false, length = 20)
    private String status = "ABERTA";

    @Column(name = "criado_em", updatable = false)
    private LocalDateTime criadoEm;

    public DenunciaServico() {
    }

    @PrePersist
    protected void onCreate() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.status == null || this.status.isBlank()) {
            this.status = "ABERTA";
        }
    }

    public Long getId() {
        return id;
    }

    public Servico getServico() {
        return servico;
    }

    public void setServico(Servico servico) {
        this.servico = servico;
    }

    public String getServicoTituloSnapshot() {
        return servicoTituloSnapshot;
    }

    public void setServicoTituloSnapshot(String servicoTituloSnapshot) {
        this.servicoTituloSnapshot = servicoTituloSnapshot;
    }

    public String getServicoCategoriaSnapshot() {
        return servicoCategoriaSnapshot;
    }

    public void setServicoCategoriaSnapshot(String servicoCategoriaSnapshot) {
        this.servicoCategoriaSnapshot = servicoCategoriaSnapshot;
    }

    public String getNomeNegocioSnapshot() {
        return nomeNegocioSnapshot;
    }

    public void setNomeNegocioSnapshot(String nomeNegocioSnapshot) {
        this.nomeNegocioSnapshot = nomeNegocioSnapshot;
    }

    public Long getEmpreendedorIdSnapshot() {
        return empreendedorIdSnapshot;
    }

    public void setEmpreendedorIdSnapshot(Long empreendedorIdSnapshot) {
        this.empreendedorIdSnapshot = empreendedorIdSnapshot;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public String getMotivo() {
        return motivo;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }

    public String getDetalhes() {
        return detalhes;
    }

    public void setDetalhes(String detalhes) {
        this.detalhes = detalhes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCriadoEm() {
        return criadoEm;
    }
}
