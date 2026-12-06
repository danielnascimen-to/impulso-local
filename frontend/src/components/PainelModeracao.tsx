import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getErrorMessage } from '../services/api';
import type {
  DenunciaServico,
  Empreendedor,
  NotificacaoItem,
  PaginaResponse,
  Servico,
  StatusModeracao,
  SuporteMensagem
} from '../types/api';
import {
  buildInstagramLink,
  formatTipoAtendimento,
  sanitizeExternalUrl
} from '../utils/contactHelpers';
import { sanitizeImageUrl } from '../utils/imageHelpers';
import { ChatModeracao } from './ChatModeracao';
import { Pagination } from './Pagination';

const STATUS_TABS: Array<{ value: StatusModeracao | ''; label: string }> = [
  { value: 'PENDENTE', label: 'Pendentes' },
  { value: 'APROVADO', label: 'Aprovados' },
  { value: 'REJEITADO', label: 'Rejeitados' },
  { value: '', label: 'Todos' }
];

export interface ModeracaoNavInicial {
  secao?: 'empreendedores' | 'denuncias' | 'suporte';
  statusFiltro?: StatusModeracao | '';
  chatEmpreendedorId?: number | null;
}

interface PainelModeracaoProps {
  unreadMap?: Record<number, NotificacaoItem>;
  onMarcarLida?: (empreendedorId: number, ultimaMensagemId: number) => void;
  navInicial?: ModeracaoNavInicial | null;
  onConsumeNavInicial?: () => void;
}

function formatarPreco(valor?: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number(valor || 0));
}

function formatarDataHora(iso?: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function PainelModeracao({
  unreadMap = {},
  onMarcarLida,
  navInicial,
  onConsumeNavInicial
}: PainelModeracaoProps) {
  const [secao, setSecao] = useState<'empreendedores' | 'denuncias' | 'suporte'>(
    () => navInicial?.secao || 'empreendedores'
  );
  const [statusFiltro, setStatusFiltro] = useState<StatusModeracao | ''>(() => {
    if (navInicial?.chatEmpreendedorId) return '';
    if (navInicial?.statusFiltro !== undefined) return navInicial.statusFiltro;
    return 'PENDENTE';
  });
  const [busca, setBusca] = useState('');
  const [buscaAplicada, setBuscaAplicada] = useState('');
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState<PaginaResponse<Empreendedor>>({
    content: [],
    page: 0,
    totalPages: 0,
    totalElements: 0
  });
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [feedback, setFeedback] = useState('');
  const [motivos, setMotivos] = useState<Record<number, string>>({});
  const [rejeitandoId, setRejeitandoId] = useState<number | null>(null);
  const [chatAbertoId, setChatAbertoId] = useState<number | null>(
    () => navInicial?.chatEmpreendedorId ?? null
  );
  const [servicosAbertoId, setServicosAbertoId] = useState<number | null>(null);
  const [servicosPorEmp, setServicosPorEmp] = useState<Record<number, Servico[]>>({});
  const [carregandoServicosId, setCarregandoServicosId] = useState<number | null>(null);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const [denuncias, setDenuncias] = useState<DenunciaServico[]>([]);
  const [loadingDenuncias, setLoadingDenuncias] = useState(false);

  const [suporteLista, setSuporteLista] = useState<SuporteMensagem[]>([]);
  const [loadingSuporte, setLoadingSuporte] = useState(false);

  const carregarReqIdRef = useRef(0);

  const carregar = useCallback(async () => {
    const reqId = ++carregarReqIdRef.current;
    setLoading(true);
    setErro('');
    try {
      const res = await api.listarFilaModeracao({
        status: statusFiltro,
        busca: buscaAplicada,
        page,
        size: 24
      });
      if (reqId !== carregarReqIdRef.current) return;
      setDados(res);
    } catch (err) {
      if (reqId !== carregarReqIdRef.current) return;
      setErro(getErrorMessage(err));
    } finally {
      if (reqId === carregarReqIdRef.current) {
        setLoading(false);
      }
    }
  }, [statusFiltro, buscaAplicada, page]);

  const carregarDenuncias = useCallback(async () => {
    setLoadingDenuncias(true);
    try {
      const lista = await api.listarDenunciasAdmin('ABERTA');
      setDenuncias(Array.isArray(lista) ? lista : []);
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setLoadingDenuncias(false);
    }
  }, []);

  const carregarSuporte = useCallback(async () => {
    setLoadingSuporte(true);
    try {
      const lista = await api.listarSuporteAdmin('ABERTA');
      setSuporteLista(Array.isArray(lista) ? lista : []);
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setLoadingSuporte(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    carregarDenuncias();
    carregarSuporte();
  }, [carregarDenuncias, carregarSuporte]);

  useEffect(() => {
    if (!navInicial) return;

    if (navInicial.secao) {
      setSecao(navInicial.secao);
    }
    if (navInicial.chatEmpreendedorId) {
      setSecao('empreendedores');
      setStatusFiltro('');
      setBusca('');
      setBuscaAplicada('');
      setPage(0);
      setChatAbertoId(navInicial.chatEmpreendedorId);
    } else if (navInicial.statusFiltro !== undefined) {
      setStatusFiltro(navInicial.statusFiltro);
      setPage(0);
    }

    if (navInicial.secao === 'denuncias') {
      carregarDenuncias();
    } else if (navInicial.secao === 'suporte') {
      carregarSuporte();
    }

    onConsumeNavInicial?.();
  }, [navInicial, onConsumeNavInicial, carregarDenuncias, carregarSuporte]);

  useEffect(() => {
    if (!chatAbertoId || loading) return;
    const el = document.getElementById(`mod-emp-${chatAbertoId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [chatAbertoId, loading, dados.content]);

  async function toggleServicosEmpreendedor(empId: number) {
    if (servicosAbertoId === empId) {
      setServicosAbertoId(null);
      return;
    }
    setServicosAbertoId(empId);
    setCarregandoServicosId(empId);
    try {
      const res = await api.listarServicos({ empreendedorId: empId, page: 0, size: 50 });
      setServicosPorEmp((prev) => ({ ...prev, [empId]: res?.content || [] }));
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setCarregandoServicosId(null);
    }
  }

  async function excluirServicoAdmin(servicoId: number, titulo: string, empId?: number) {
    if (!window.confirm(`Excluir definitivamente o produto/serviço "${titulo}"?`)) {
      return;
    }
    setProcessandoId(servicoId);
    setErro('');
    setFeedback('');
    try {
      await api.deletarServico(servicoId);
      setFeedback(`Serviço "${titulo}" excluído pela moderação.`);
      if (empId) {
        setServicosPorEmp((prev) => ({
          ...prev,
          [empId]: (prev[empId] || []).filter((s) => s.id !== servicoId)
        }));
      }
      await carregarDenuncias();
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setProcessandoId(null);
    }
  }

  async function descartarDenuncia(denuncia: DenunciaServico) {
    setProcessandoId(denuncia.id);
    setErro('');
    setFeedback('');
    try {
      await api.atualizarStatusDenunciaAdmin(denuncia.id, 'DESCARTADA');
      setFeedback(`Denúncia #${denuncia.id} marcada como descartada.`);
      await carregarDenuncias();
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setProcessandoId(null);
    }
  }

  async function atualizarSuporte(item: SuporteMensagem, status: 'RESPONDIDA' | 'ARQUIVADA') {
    setProcessandoId(item.id);
    setErro('');
    setFeedback('');
    try {
      await api.atualizarStatusSuporteAdmin(item.id, status);
      setFeedback(
        `Ticket #${item.id} (${item.assunto}) marcado como ${status.toLowerCase()}.`
      );
      await carregarSuporte();
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setProcessandoId(null);
    }
  }

  async function aprovar(emp: Empreendedor) {
    setProcessandoId(emp.id);
    setErro('');
    setFeedback('');
    try {
      await api.moderarEmpreendedor(emp.id, { status: 'APROVADO' });
      setFeedback(`"${emp.nomeNegocio}" foi aprovado e o empreendedor foi notificado.`);
      await carregar();
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setProcessandoId(null);
    }
  }

  async function confirmarRejeicao(emp: Empreendedor) {
    const motivo = (motivos[emp.id] || '').trim();
    if (!motivo) {
      setErro('Informe o motivo da rejeição antes de confirmar.');
      return;
    }

    setProcessandoId(emp.id);
    setErro('');
    setFeedback('');
    try {
      await api.moderarEmpreendedor(emp.id, {
        status: 'REJEITADO',
        motivoRejeicao: motivo
      });
      setRejeitandoId(null);
      setMotivos((prev) => ({ ...prev, [emp.id]: '' }));
      setFeedback(`"${emp.nomeNegocio}" foi rejeitado e o empreendedor foi notificado.`);
      await carregar();
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setProcessandoId(null);
    }
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h1>Painel de Moderação (Admin)</h1>
          <p>
            Revise cadastros, gerencie produtos/serviços, analise denúncias e responda o suporte.
          </p>
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className={secao === 'empreendedores' ? 'chip active' : 'chip'}
          onClick={() => setSecao('empreendedores')}
        >
          Cadastros de Empreendedores
        </button>
        <button
          type="button"
          className={secao === 'denuncias' ? 'chip active' : 'chip'}
          onClick={() => {
            setSecao('denuncias');
            carregarDenuncias();
          }}
        >
          Denúncias de Serviços
          {denuncias.length > 0 && <span className="notif-badge">{denuncias.length}</span>}
        </button>
        <button
          type="button"
          className={secao === 'suporte' ? 'chip active' : 'chip'}
          onClick={() => {
            setSecao('suporte');
            carregarSuporte();
          }}
        >
          Suporte / Dúvidas
          {suporteLista.length > 0 && <span className="notif-badge">{suporteLista.length}</span>}
        </button>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {erro && <div className="alert alert-error">{erro}</div>}

      {secao === 'suporte' ? (
        loadingSuporte ? (
          <div className="state-box">Carregando mensagens do suporte...</div>
        ) : suporteLista.length === 0 ? (
          <div className="state-box">Nenhuma dúvida pendente no suporte.</div>
        ) : (
          <div className="stack-list">
            {suporteLista.map((item) => (
              <article key={item.id} className="moderation-card">
                <div className="moderation-info">
                  <div className="card-top">
                    <h3>
                      #{item.id} — {item.assunto}
                    </h3>
                    <span className="badge badge-pending">{item.status}</span>
                  </div>
                  <p className="card-subtitle">
                    De: <strong>{item.nome}</strong> • {item.email} •{' '}
                    {formatarDataHora(item.criadoEm)}
                  </p>
                  <p className="servico-mini-desc" style={{ marginTop: '0.5rem' }}>
                    {item.mensagem}
                  </p>
                </div>

                <div className="moderation-actions">
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent(`Suporte Vizin — Re: ${item.assunto}`)}`}
                    className="btn btn-secondary"
                  >
                    Responder por e-mail
                  </a>
                  <button
                    type="button"
                    className="btn btn-approve"
                    disabled={processandoId === item.id}
                    onClick={() => atualizarSuporte(item, 'RESPONDIDA')}
                  >
                    Concluir
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={processandoId === item.id}
                    onClick={() => atualizarSuporte(item, 'ARQUIVADA')}
                  >
                    Arquivar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : secao === 'denuncias' ? (
        loadingDenuncias ? (
          <div className="state-box">Carregando denúncias abertas...</div>
        ) : denuncias.length === 0 ? (
          <div className="state-box">Nenhuma denúncia em aberto no momento.</div>
        ) : (
          <div className="stack-list">
            {denuncias.map((d) => (
              <article key={d.id} className="moderation-card">
                <div className="moderation-info">
                  <div className="card-top">
                    <h3>
                      Denúncia #{d.id} — {d.servicoTitulo}
                    </h3>
                    <span className="badge badge-rejected">{d.motivo}</span>
                  </div>
                  <p className="card-subtitle">
                    Negócio: <strong>{d.nomeNegocio}</strong> • Categoria: {d.servicoCategoria} •
                    Denunciado por: {d.denuncianteNome}
                  </p>
                  {d.detalhes && (
                    <div className="rejection-box">
                      <strong>Detalhes:</strong> {d.detalhes}
                    </div>
                  )}
                </div>

                <div className="moderation-actions">
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={processandoId === d.servicoId || processandoId === d.id}
                    onClick={() =>
                      excluirServicoAdmin(d.servicoId, d.servicoTitulo, d.empreendedorId)
                    }
                  >
                    Excluir serviço
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={processandoId === d.id}
                    onClick={() => descartarDenuncia(d)}
                  >
                    Descartar denúncia
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <>
          <div className="moderation-toolbar">
            <div className="chip-row">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  className={statusFiltro === tab.value ? 'chip active' : 'chip'}
                  onClick={() => {
                    setStatusFiltro(tab.value);
                    setPage(0);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form
              className="inline-search"
              onSubmit={(e) => {
                e.preventDefault();
                setPage(0);
                setBuscaAplicada(busca);
              }}
            >
              <input
                type="search"
                placeholder="Buscar por nome, negócio ou e-mail..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Buscar
              </button>
            </form>
          </div>

          {loading ? (
            <div className="state-box">Carregando fila de moderação...</div>
          ) : dados.content.length === 0 ? (
            <div className="state-box">Nenhum registro encontrado nesta fila.</div>
          ) : (
            <>
              <div className="stack-list">
                {dados.content.map((emp) => {
                  const insta = buildInstagramLink(emp.instagram);
                  const siteUrl = sanitizeExternalUrl(emp.sitePortfolio);
                  const imgUrl = sanitizeImageUrl(emp.imagemUrl);
                  const servicosDoEmp = servicosPorEmp[emp.id] || [];

                  return (
                    <article
                      key={emp.id}
                      id={`mod-emp-${emp.id}`}
                      className="moderation-card"
                    >
                      <div className="moderation-info">
                        {imgUrl && (
                          <div className="moderation-thumb-wrap">
                            <img
                              src={imgUrl}
                              alt={`Imagem de ${emp.nomeNegocio}`}
                              className="moderation-thumb"
                            />
                          </div>
                        )}
                        <div className="card-top">
                          <h3>
                            #{emp.id} — {emp.nomeNegocio}
                          </h3>
                          <span
                            className={
                              emp.status === 'APROVADO'
                                ? 'badge badge-approved'
                                : emp.status === 'REJEITADO'
                                  ? 'badge badge-rejected'
                                  : 'badge badge-pending'
                            }
                          >
                            {emp.status}
                          </span>
                        </div>
                        <p className="card-subtitle">
                          Responsável: {emp.nome} • Ramo: {emp.ramoAtuacao} •{' '}
                          {formatTipoAtendimento(emp.tipoAtendimento)}
                        </p>
                        <p className="small-meta">
                          {emp.localizacao} • {emp.telefone} • {emp.email}
                        </p>
                        {(insta || siteUrl) && (
                          <div className="social-links social-links-compact">
                            {insta && (
                              <a
                                href={insta.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-pill"
                              >
                                Instagram {insta.handle}
                              </a>
                            )}
                            {siteUrl && (
                              <a
                                href={siteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-pill"
                              >
                                Verificar Site ↗
                              </a>
                            )}
                          </div>
                        )}
                        {emp.motivoRejeicao && (
                          <div className="rejection-box">
                            <strong>Motivo atual:</strong> {emp.motivoRejeicao}
                          </div>
                        )}
                      </div>

                      <div className="moderation-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => toggleServicosEmpreendedor(emp.id)}
                        >
                          {servicosAbertoId === emp.id ? 'Fechar serviços' : 'Serviços'}
                        </button>
                        <button
                          type="button"
                          className={unreadMap[emp.id] ? 'btn btn-notif' : 'btn btn-ghost'}
                          onClick={() =>
                            setChatAbertoId(chatAbertoId === emp.id ? null : emp.id)
                          }
                        >
                          {chatAbertoId === emp.id ? 'Fechar chat' : 'Mensagens'}
                          {unreadMap[emp.id] && <span className="notif-badge">Nova</span>}
                        </button>
                        {emp.status !== 'APROVADO' && (
                          <button
                            type="button"
                            className="btn btn-approve"
                            disabled={processandoId === emp.id}
                            onClick={() => aprovar(emp)}
                          >
                            Aprovar
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-danger"
                          disabled={processandoId === emp.id}
                          onClick={() =>
                            setRejeitandoId(rejeitandoId === emp.id ? null : emp.id)
                          }
                        >
                          Rejeitar
                        </button>
                      </div>

                      {servicosAbertoId === emp.id && (
                        <div className="moderation-chat-slot">
                          <div className="servicos-manager">
                            <div className="servicos-manager-header">
                              <strong>Produtos / Serviços de {emp.nomeNegocio}</strong>
                              <span className="small-meta">{servicosDoEmp.length} item(ns)</span>
                            </div>
                            {carregandoServicosId === emp.id ? (
                              <div className="chat-empty">Carregando serviços...</div>
                            ) : servicosDoEmp.length === 0 ? (
                              <div className="chat-empty">
                                Este negócio não possui serviços cadastrados.
                              </div>
                            ) : (
                              <div className="servicos-mini-list">
                                {servicosDoEmp.map((srv) => {
                                  const thumb = sanitizeImageUrl(srv.imagemUrl);
                                  return (
                                    <div key={srv.id} className="servico-mini-item">
                                      {thumb && (
                                        <img
                                          src={thumb}
                                          alt={`Foto de ${srv.titulo}`}
                                          className="servico-mini-thumb"
                                        />
                                      )}
                                      <div className="servico-mini-info">
                                        <div className="servico-mini-top">
                                          <strong>{srv.titulo}</strong>
                                          <span className="price-tag">
                                            {formatarPreco(srv.preco)}
                                          </span>
                                        </div>
                                        <span className="small-meta">{srv.categoria}</span>
                                        <p className="servico-mini-desc">{srv.descricao}</p>
                                      </div>
                                      <button
                                        type="button"
                                        className="btn btn-danger btn-sm"
                                        disabled={processandoId === srv.id}
                                        onClick={() =>
                                          excluirServicoAdmin(srv.id, srv.titulo, emp.id)
                                        }
                                      >
                                        Excluir
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {rejeitandoId === emp.id && (
                        <div className="reject-form">
                          <input
                            type="text"
                            maxLength={255}
                            placeholder="Informe o motivo da rejeição (obrigatório)"
                            value={motivos[emp.id] || ''}
                            onChange={(e) =>
                              setMotivos((prev) => ({ ...prev, [emp.id]: e.target.value }))
                            }
                          />
                          <button
                            type="button"
                            className="btn btn-danger"
                            disabled={processandoId === emp.id}
                            onClick={() => confirmarRejeicao(emp)}
                          >
                            Confirmar rejeição
                          </button>
                        </div>
                      )}

                      {chatAbertoId === emp.id && (
                        <div className="moderation-chat-slot">
                          <ChatModeracao
                            empreendedorId={emp.id}
                            onMensagensLidas={onMarcarLida}
                            placeholder="Solicite ajustes ou responda ao empreendedor..."
                          />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              <Pagination
                page={dados.page}
                totalPages={dados.totalPages}
                totalElements={dados.totalElements}
                onPageChange={setPage}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
