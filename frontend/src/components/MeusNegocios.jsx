import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  buildInstagramLink,
  formatTipoAtendimento,
  sanitizeExternalUrl,
  TIPO_ATENDIMENTO_OPTIONS
} from '../utils/contactHelpers';
import { Pagination } from './Pagination';

const INITIAL_FORM = {
  nome: '',
  nomeNegocio: '',
  ramoAtuacao: '',
  telefone: '',
  email: '',
  localizacao: 'Niterói - RJ',
  tipoAtendimento: 'PRESENCIAL',
  instagram: '',
  sitePortfolio: ''
};

function statusBadgeClass(status) {
  if (status === 'APROVADO') return 'badge badge-approved';
  if (status === 'REJEITADO') return 'badge badge-rejected';
  return 'badge badge-pending';
}

export function MeusNegocios() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [camposErro, setCamposErro] = useState(null);
  const [sucesso, setSucesso] = useState('');

  const carregar = useCallback(async (paginaAtual) => {
    setLoading(true);
    setErro('');
    try {
      const res = await api.listarMeusEmpreendedores({ page: paginaAtual, size: 12 });
      setDados(res);
    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar(page);
  }, [carregar, page]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErro('');
    setCamposErro(null);
    setSucesso('');

    try {
      const payload = {
        ...form,
        instagram: form.instagram.trim() || null,
        sitePortfolio: form.sitePortfolio.trim() || null
      };
      const criado = await api.criarEmpreendedor(payload);
      setForm(INITIAL_FORM);
      setSucesso(
        criado.status === 'APROVADO'
          ? `Negócio "${criado.nomeNegocio}" publicado no mural!`
          : `Negócio "${criado.nomeNegocio}" enviado para moderação (status: PENDENTE).`
      );
      setPage(0);
      await carregar(0);
    } catch (err) {
      setErro(err.message);
      setCamposErro(err.campos || null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h1>Meus Negócios</h1>
          <p>
            Cadastre seu empreendimento e acompanhe a aprovação. Novos cadastros e edições
            passam pela análise da administração antes de aparecerem no mural público.
          </p>
        </div>
      </div>

      <div className="two-col-layout">
        <div className="panel">
          <h2>Cadastrar novo negócio</h2>

          {sucesso && <div className="alert alert-success">{sucesso}</div>}
          {erro && (
            <div className="alert alert-error">
              <div>{erro}</div>
              {camposErro && (
                <ul className="field-errors">
                  {Object.entries(camposErro).map(([k, v]) => (
                    <li key={k}>
                      <strong>{k}:</strong> {v}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit}>
            <label>
              Seu nome
              <input
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Nome do responsável"
              />
            </label>
            <label>
              Nome do negócio
              <input
                required
                value={form.nomeNegocio}
                onChange={(e) => setForm({ ...form, nomeNegocio: e.target.value })}
                placeholder="Ex: Café da Praia"
              />
            </label>
            <label>
              Ramo de atuação
              <input
                required
                value={form.ramoAtuacao}
                onChange={(e) => setForm({ ...form, ramoAtuacao: e.target.value })}
                placeholder="Ex: Gastronomia Artesanal"
              />
            </label>
            <label>
              Tipo de atendimento
              <select
                value={form.tipoAtendimento}
                onChange={(e) => setForm({ ...form, tipoAtendimento: e.target.value })}
              >
                {TIPO_ATENDIMENTO_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Telefone / WhatsApp comercial
              <input
                required
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                placeholder="(21) 99999-0000"
              />
            </label>
            <label>
              E-mail comercial
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="contato@seunegocio.com"
              />
              <span className="field-hint">
                E-mail comercial exibido no mural para contato dos clientes.
              </span>
            </label>
            <label>
              Localização / Área de atendimento
              <input
                required
                value={form.localizacao}
                onChange={(e) => setForm({ ...form, localizacao: e.target.value })}
                placeholder="Ex: Icaraí - Niterói/RJ"
              />
              <span className="field-hint">
                Privacidade: se trabalha de casa, informe apenas bairro e cidade (não informe rua ou número residencial).
              </span>
            </label>
            <label>
              Instagram (opcional)
              <input
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                placeholder="@seunegocio"
              />
            </label>
            <label>
              Site ou Portfólio (opcional)
              <input
                type="url"
                value={form.sitePortfolio}
                onChange={(e) => setForm({ ...form, sitePortfolio: e.target.value })}
                placeholder="https://seunegocio.com.br"
              />
            </label>

            <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
              {saving ? 'Enviando...' : 'Enviar para moderação'}
            </button>
          </form>
        </div>

        <div className="panel">
          <h2>Seus cadastros</h2>
          {loading ? (
            <div className="state-box">Carregando seus negócios...</div>
          ) : dados.content.length === 0 ? (
            <div className="state-box">Você ainda não cadastrou nenhum negócio.</div>
          ) : (
            <>
              <div className="stack-list">
                {dados.content.map((emp) => {
                  const insta = buildInstagramLink(emp.instagram);
                  const siteUrl = sanitizeExternalUrl(emp.sitePortfolio);

                  return (
                    <article key={emp.id} className="list-card">
                      <div className="card-top">
                        <strong>{emp.nomeNegocio}</strong>
                        <span className={statusBadgeClass(emp.status)}>{emp.status}</span>
                      </div>
                      <p className="card-subtitle">
                        {emp.ramoAtuacao} • {formatTipoAtendimento(emp.tipoAtendimento)} • {emp.localizacao}
                      </p>
                      <p className="small-meta">
                        {emp.telefone} • {emp.email}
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
                              {insta.handle}
                            </a>
                          )}
                          {siteUrl && (
                            <a
                              href={siteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-pill"
                            >
                              Portfólio / Site ↗
                            </a>
                          )}
                        </div>
                      )}
                      {emp.status === 'REJEITADO' && emp.motivoRejeicao && (
                        <div className="rejection-box">
                          <strong>Motivo da rejeição:</strong> {emp.motivoRejeicao}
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
        </div>
      </div>
    </section>
  );
}
