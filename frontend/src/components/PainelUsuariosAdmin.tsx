import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { api, getErrorMessage } from '../services/api';
import type { PaginaResponse, Role, UsuarioAdmin } from '../types/api';
import { Pagination } from './Pagination';

const ROLE_TABS: Array<{ value: Role | ''; label: string }> = [
  { value: '', label: 'Todos' },
  { value: 'ROLE_ADMIN', label: 'Administradores' },
  { value: 'ROLE_USER', label: 'Usuários comuns' }
];

export function PainelUsuariosAdmin() {
  const { user } = useAuth();
  const [roleFiltro, setRoleFiltro] = useState<Role | ''>('');
  const [busca, setBusca] = useState('');
  const [buscaAplicada, setBuscaAplicada] = useState('');
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState<PaginaResponse<UsuarioAdmin>>({
    content: [],
    page: 0,
    totalPages: 0,
    totalElements: 0
  });
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [feedback, setFeedback] = useState('');
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const res = await api.listarUsuariosAdmin({
        role: roleFiltro,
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
  }, [roleFiltro, buscaAplicada, page]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function alternarRole(alvo: UsuarioAdmin) {
    const promover = alvo.role !== 'ROLE_ADMIN';
    const novaRole: Role = promover ? 'ROLE_ADMIN' : 'ROLE_USER';
    const confirmMsg = promover
      ? `Promover "${alvo.nome}" (${alvo.email}) para Administrador?`
      : `Remover privilégios de Administrador de "${alvo.nome}" (${alvo.email})?`;

    if (!window.confirm(confirmMsg)) {
      return;
    }

    setProcessandoId(alvo.id);
    setErro('');
    setFeedback('');

    try {
      await api.alterarRoleUsuario(alvo.id, novaRole);
      setFeedback(
        promover
          ? `"${alvo.nome}" agora é Administrador. A pessoa precisa fazer login novamente para liberar o painel.`
          : `"${alvo.nome}" voltou para Usuário comum.`
      );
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
          <h1>Equipe e Administradores</h1>
          <p>
            Para adicionar um novo administrador, peça que a pessoa crie uma conta comum
            pelo cadastro do site e promova-a por aqui.
          </p>
        </div>
      </div>

      <div className="moderation-toolbar">
        <div className="chip-row">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              className={roleFiltro === tab.value ? 'chip active' : 'chip'}
              onClick={() => {
                setRoleFiltro(tab.value);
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
            placeholder="Buscar por nome ou e-mail..."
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
        <div className="state-box">Carregando usuários...</div>
      ) : dados.content.length === 0 ? (
        <div className="state-box">Nenhum usuário encontrado para este filtro.</div>
      ) : (
        <>
          <div className="stack-list">
            {dados.content.map((u) => {
              const ehAdmin = u.role === 'ROLE_ADMIN';
              const ehProprioUsuario =
                u.id === user?.id ||
                (Boolean(user?.email) && u.email.toLowerCase() === user?.email.toLowerCase());

              return (
                <article key={u.id} className="moderation-card">
                  <div className="moderation-info">
                    <div className="card-top">
                      <h3>
                        #{u.id} — {u.nome}
                      </h3>
                      <div className="badge-group">
                        <span className={ehAdmin ? 'badge badge-admin' : 'badge badge-neutral'}>
                          {ehAdmin ? 'ADMIN' : 'USER'}
                        </span>
                        {!u.ativo && <span className="badge badge-rejected">INATIVO</span>}
                      </div>
                    </div>
                    <p className="small-meta">{u.email}</p>
                  </div>

                  <div className="moderation-actions">
                    {ehProprioUsuario ? (
                      <span className="self-tag">Sua conta atual</span>
                    ) : ehAdmin ? (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={processandoId === u.id}
                        onClick={() => alternarRole(u)}
                      >
                        Rebaixar para Usuário
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={processandoId === u.id}
                        onClick={() => alternarRole(u)}
                      >
                        Promover a Admin
                      </button>
                    )}
                  </div>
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
