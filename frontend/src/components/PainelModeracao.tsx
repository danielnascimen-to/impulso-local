import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from '../services/api';
import type {
  Empreendedor,
  NotificacaoItem,
  PaginaResponse,
  StatusModeracao
} from '../types/api';
import {
  buildInstagramLink,
  formatTipoAtendimento,
  sanitizeExternalUrl
} from '../utils/contactHelpers';
import { ChatModeracao } from './ChatModeracao';
import { Pagination } from './Pagination';

const STATUS_TABS: Array<{ value: StatusModeracao | ''; label: string }> = [
  { value: 'PENDENTE', label: 'Pendentes' },
  { value: 'APROVADO', label: 'Aprovados' },
  { value: 'REJEITADO', label: 'Rejeitados' },
  { value: '', label: 'Todos' }
];

interface PainelModeracaoProps {
  unreadMap?: Record<number, NotificacaoItem>;
  onMarcarLida?: (empreendedorId: number, ultimaMensagemId: number) => void;
  chatInicialId?: number | null;
  onConsumeChatInicial?: () => void;
}

export function PainelModeracao({
  unreadMap = {},
  onMarcarLida,
  chatInicialId,
  onConsumeChatInicial
}: PainelModeracaoProps) {
  const [statusFiltro, setStatusFiltro] = useState<StatusModeracao | ''>('PENDENTE');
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
  const [chatAbertoId, setChatAbertoId] = useState<number | null>(null);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const res = await api.listarFilaModeracao({
        status: statusFiltro,
        busca: buscaAplicada,
        page,
        size: 12
      });
      setDados(res);
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFiltro, buscaAplicada, page]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    if (chatInicialId) {
      setStatusFiltro('');
      setChatAbertoId(chatInicialId);
      onConsumeChatInicial?.();
    }
  }, [chatInicialId, onConsumeChatInicial]);

  async function aprovar(emp: Empreendedor) {
    setProcessandoId(emp.id);
    setErro('');
    setFeedback('');
    try {
      await api.moderarEmpreendedor(emp.id, { status: 'APROVADO' });
      setFeedback(`"${emp.nomeNegocio}" foi aprovado e já aparece no mural público.`);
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
      setFeedback(`"${emp.nomeNegocio}" foi rejeitado com justificativa registrada.`);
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
          <p>Revise contato, canais externos e endereço antes de liberar a vitrine pública.</p>
        </div>
      </div>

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

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {erro && <div className="alert alert-error">{erro}</div>}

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

              return (
                <article key={emp.id} className="moderation-card">
                  <div className="moderation-info">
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
    </section>
  );
}
