import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent
} from 'react';
import { api, ApiError, getErrorMessage } from '../services/api';
import type {
  Empreendedor,
  EmpreendedorPayload,
  NotificacaoItem,
  PaginaResponse,
  StatusModeracao,
  TipoAtendimento
} from '../types/api';
import {
  buildInstagramLink,
  formatTipoAtendimento,
  sanitizeExternalUrl,
  TIPO_ATENDIMENTO_OPTIONS
} from '../utils/contactHelpers';
import { compressImageFile, sanitizeImageUrl } from '../utils/imageHelpers';
import { mergeUnique } from '../utils/filterHelpers';
import { AutocompleteInput } from './AutocompleteInput';
import { ChatModeracao } from './ChatModeracao';

const RAMOS_ATUACAO_SUGERIDOS = [
  'Gastronomia Artesanal',
  'Alimentação e Confeitaria',
  'Moda e Costura',
  'Manutenção de Eletrônicos',
  'Tecnologia e Informática',
  'Beleza e Estética',
  'Barbearia e Salão',
  'Artesanato e Decoração',
  'Serviços Gerais e Reparos',
  'Aulas Particulares e Reforço',
  'Saúde e Bem-estar',
  'Pet Shop e Cuidados Animais',
  'Eventos e Fotografia',
  'Consultoria e Finanças',
  'Comércio de Bairro'
];
import { GerenciarServicosNegocio } from './GerenciarServicosNegocio';
import { Pagination } from './Pagination';

interface EmpreendedorFormState {
  nome: string;
  nomeNegocio: string;
  ramoAtuacao: string;
  telefone: string;
  email: string;
  localizacao: string;
  tipoAtendimento: TipoAtendimento;
  instagram: string;
  sitePortfolio: string;
  imagemUrl: string;
}

const INITIAL_FORM: EmpreendedorFormState = {
  nome: '',
  nomeNegocio: '',
  ramoAtuacao: '',
  telefone: '',
  email: '',
  localizacao: 'Niterói - RJ',
  tipoAtendimento: 'PRESENCIAL',
  instagram: '',
  sitePortfolio: '',
  imagemUrl: ''
};

function statusBadgeClass(status: StatusModeracao): string {
  if (status === 'APROVADO') return 'badge badge-approved';
  if (status === 'REJEITADO') return 'badge badge-rejected';
  return 'badge badge-pending';
}

interface MeusNegociosProps {
  unreadMap?: Record<number, NotificacaoItem>;
  onMarcarLida?: (empreendedorId: number, ultimaMensagemId: number) => void;
  chatInicialId?: number | null;
  onConsumeChatInicial?: () => void;
}

export function MeusNegocios({
  unreadMap = {},
  onMarcarLida,
  chatInicialId,
  onConsumeChatInicial
}: MeusNegociosProps) {
  const [form, setForm] = useState<EmpreendedorFormState>(INITIAL_FORM);
  const [editando, setEditando] = useState<Empreendedor | null>(null);
  const [chatAbertoId, setChatAbertoId] = useState<number | null>(null);
  const [servicosAbertoId, setServicosAbertoId] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState<PaginaResponse<Empreendedor>>({
    content: [],
    page: 0,
    totalPages: 0,
    totalElements: 0
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processandoImagem, setProcessandoImagem] = useState(false);
  const [erro, setErro] = useState('');
  const [camposErro, setCamposErro] = useState<Record<string, string> | null>(null);
  const [sucesso, setSucesso] = useState('');
  const formPanelRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const carregar = useCallback(async (paginaAtual: number) => {
    setLoading(true);
    setErro('');
    try {
      const res = await api.listarMeusEmpreendedores({ page: paginaAtual, size: 12 });
      setDados(res);
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar(page);
  }, [carregar, page]);

  useEffect(() => {
    if (chatInicialId) {
      setChatAbertoId(chatInicialId);
      onConsumeChatInicial?.();
    }
  }, [chatInicialId, onConsumeChatInicial]);

  function iniciarEdicao(emp: Empreendedor) {
    setErro('');
    setCamposErro(null);
    setSucesso('');
    setEditando(emp);
    setForm({
      nome: emp.nome || '',
      nomeNegocio: emp.nomeNegocio || '',
      ramoAtuacao: emp.ramoAtuacao || '',
      telefone: emp.telefone || '',
      email: emp.email || '',
      localizacao: emp.localizacao || 'Niterói - RJ',
      tipoAtendimento: emp.tipoAtendimento || 'PRESENCIAL',
      instagram: emp.instagram || '',
      sitePortfolio: emp.sitePortfolio || '',
      imagemUrl: emp.imagemUrl || ''
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (formPanelRef.current) {
      formPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function cancelarEdicao() {
    setEditando(null);
    setForm(INITIAL_FORM);
    setErro('');
    setCamposErro(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessandoImagem(true);
    setErro('');
    try {
      const optimized = await compressImageFile(file);
      setForm((prev) => ({ ...prev, imagemUrl: optimized }));
    } catch (err) {
      setErro(getErrorMessage(err, 'Erro ao processar a imagem.'));
    } finally {
      setProcessandoImagem(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.ramoAtuacao.trim()) {
      setErro('Selecione ou informe o ramo de atuação do seu negócio.');
      return;
    }
    setSaving(true);
    setErro('');
    setCamposErro(null);
    setSucesso('');

    try {
      const payload: EmpreendedorPayload = {
        ...form,
        instagram: form.instagram.trim() || null,
        sitePortfolio: form.sitePortfolio.trim() || null,
        imagemUrl: form.imagemUrl.trim() || null
      };

      if (editando) {
        const atualizado = await api.atualizarEmpreendedor(editando.id, payload);
        setEditando(null);
        setForm(INITIAL_FORM);
        setSucesso(
          atualizado.status === 'APROVADO'
            ? `Negócio "${atualizado.nomeNegocio}" atualizado e publicado no mural!`
            : `Alterações em "${atualizado.nomeNegocio}" enviadas para nova análise (status: PENDENTE).`
        );
        await carregar(page);
      } else {
        const criado = await api.criarEmpreendedor(payload);
        setForm(INITIAL_FORM);
        setSucesso(
          criado.status === 'APROVADO'
            ? `Negócio "${criado.nomeNegocio}" publicado no mural!`
            : `Negócio "${criado.nomeNegocio}" enviado para moderação (status: PENDENTE).`
        );
        setPage(0);
        await carregar(0);
      }
    } catch (err) {
      setErro(getErrorMessage(err));
      setCamposErro(err instanceof ApiError ? err.campos : null);
    } finally {
      setSaving(false);
    }
  }

  const previewUrl = sanitizeImageUrl(form.imagemUrl);
  const isUploadedDataUrl = form.imagemUrl.startsWith('data:image/');

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h1>Meus Negócios</h1>
          <p>
            Cadastre seu empreendimento, envie uma logo ou foto do serviço e acompanhe a aprovação.
          </p>
        </div>
      </div>

      <div className="two-col-layout">
        <div
          ref={formPanelRef}
          className={editando ? 'panel panel-editing' : 'panel'}
        >
          <div className="panel-title-row">
            <h2>
              {editando
                ? `Editando: ${editando.nomeNegocio}`
                : 'Cadastrar novo negócio'}
            </h2>
            {editando && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={cancelarEdicao}
              >
                Cancelar
              </button>
            )}
          </div>

          {editando?.status === 'REJEITADO' && editando.motivoRejeicao && (
            <div className="rejection-box rejection-box-banner">
              <strong>Motivo da recusa anterior:</strong> {editando.motivoRejeicao}
              <div className="rejection-subhint">
                Corrija os dados abaixo e reenvie nesta mesma solicitação.
              </div>
            </div>
          )}

          {editando && editando.status === 'APROVADO' && (
            <div className="alert alert-warning">
              Ao salvar alterações, o cadastro volta para <strong>PENDENTE</strong> até nova revisão do administrador.
            </div>
          )}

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
            <div className="image-upload-box">
              <div className="image-upload-header">
                <strong>Logo, foto do negócio ou imagem do serviço (opcional)</strong>
                <span className="field-hint">
                  Aparece no carrossel de destaques e na capa do seu card no Mural.
                </span>
              </div>

              {previewUrl && (
                <div className="image-preview-wrap">
                  <img
                    src={previewUrl}
                    alt="Pré-visualização da imagem do negócio"
                    className="image-preview"
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setForm((prev) => ({ ...prev, imagemUrl: '' }))}
                  >
                    Remover imagem
                  </button>
                </div>
              )}

              <div className="image-upload-actions">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="file-input-hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={processandoImagem}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {processandoImagem
                    ? 'Otimizando foto...'
                    : previewUrl
                      ? 'Trocar foto do dispositivo'
                      : 'Enviar foto do dispositivo'}
                </button>
                <span className="field-hint">PNG, JPG ou WebP (otimizado automaticamente)</span>
              </div>

              <label className="image-url-label">
                Ou cole o link direto de uma imagem (https://...)
                <input
                  type="url"
                  value={isUploadedDataUrl ? '' : form.imagemUrl}
                  onChange={(e) => setForm({ ...form, imagemUrl: e.target.value })}
                  placeholder={
                    isUploadedDataUrl
                      ? 'Foto enviada do dispositivo (clique em Remover para usar link)'
                      : 'https://exemplo.com/foto-do-negocio.jpg'
                  }
                  disabled={isUploadedDataUrl}
                />
              </label>
            </div>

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
              <AutocompleteInput
                ariaLabel="Ramo de atuação do negócio"
                placeholder="Clique para ver opções ou digite o ramo..."
                value={form.ramoAtuacao}
                options={mergeUnique(
                  dados.content.map((e) => e.ramoAtuacao),
                  RAMOS_ATUACAO_SUGERIDOS
                )}
                onChange={(val) => setForm((prev) => ({ ...prev, ramoAtuacao: val }))}
              />
            </label>
            <label>
              Tipo de atendimento
              <select
                value={form.tipoAtendimento}
                onChange={(e) =>
                  setForm({ ...form, tipoAtendimento: e.target.value as TipoAtendimento })
                }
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

            <div className="card-actions-row">
              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={saving || processandoImagem}
              >
                {saving
                  ? 'Enviando...'
                  : editando
                    ? 'Salvar e reenviar para moderação'
                    : 'Enviar para moderação'}
              </button>
              {editando && (
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  disabled={saving}
                  onClick={cancelarEdicao}
                >
                  Cancelar edição
                </button>
              )}
            </div>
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
                  const imgUrl = sanitizeImageUrl(emp.imagemUrl);
                  const emEdicao = editando?.id === emp.id;

                  return (
                    <article
                      key={emp.id}
                      className={emEdicao ? 'list-card list-card-editing' : 'list-card'}
                    >
                      <div className="list-card-media-row">
                        {imgUrl && (
                          <img
                            src={imgUrl}
                            alt={`Foto de ${emp.nomeNegocio}`}
                            className="list-card-thumb"
                          />
                        )}
                        <div className="list-card-body">
                          <div className="card-top">
                            <strong>{emp.nomeNegocio}</strong>
                            <span className={statusBadgeClass(emp.status)}>{emp.status}</span>
                          </div>
                          <p className="card-subtitle">
                            {emp.ramoAtuacao} • {formatTipoAtendimento(emp.tipoAtendimento)} •{' '}
                            {emp.localizacao}
                          </p>
                          <p className="small-meta">
                            {emp.telefone} • {emp.email}
                          </p>
                        </div>
                      </div>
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
                      <div className="list-card-actions">
                        <button
                          type="button"
                          className={
                            emp.status === 'REJEITADO'
                              ? 'btn btn-primary btn-sm'
                              : 'btn btn-secondary btn-sm'
                          }
                          onClick={() => iniciarEdicao(emp)}
                        >
                          {emp.status === 'REJEITADO'
                            ? 'Corrigir e reenviar'
                            : 'Editar cadastro'}
                        </button>
                        {emp.status === 'APROVADO' && (
                          <button
                            type="button"
                            className={
                              servicosAbertoId === emp.id
                                ? 'btn btn-primary btn-sm'
                                : 'btn btn-secondary btn-sm'
                            }
                            onClick={() =>
                              setServicosAbertoId(servicosAbertoId === emp.id ? null : emp.id)
                            }
                          >
                            {servicosAbertoId === emp.id
                              ? 'Fechar produtos/serviços'
                              : 'Produtos / Serviços'}
                          </button>
                        )}
                        <button
                          type="button"
                          className={
                            unreadMap[emp.id]
                              ? 'btn btn-notif btn-sm'
                              : 'btn btn-ghost btn-sm'
                          }
                          onClick={() =>
                            setChatAbertoId(chatAbertoId === emp.id ? null : emp.id)
                          }
                        >
                          {chatAbertoId === emp.id ? 'Fechar mensagens' : 'Mensagens com admin'}
                          {unreadMap[emp.id] && <span className="notif-badge">Nova</span>}
                        </button>
                      </div>
                      {servicosAbertoId === emp.id && emp.status === 'APROVADO' && (
                        <GerenciarServicosNegocio
                          empreendedorId={emp.id}
                          nomeNegocio={emp.nomeNegocio}
                        />
                      )}
                      {chatAbertoId === emp.id && (
                        <ChatModeracao
                          empreendedorId={emp.id}
                          onMensagensLidas={onMarcarLida}
                          placeholder="Tire dúvidas ou envie esclarecimentos para a moderação..."
                        />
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
