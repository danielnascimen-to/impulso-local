import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../services/api';
import type { EmpreendedorFiltro, PaginaResponse, Servico } from '../types/api';
import { buildWhatsAppUrl, formatTipoAtendimento } from '../utils/contactHelpers';
import { mergeUnique } from '../utils/filterHelpers';
import { AutocompleteInput } from './AutocompleteInput';
import { EmpreendedorModal } from './EmpreendedorModal';
import { Pagination } from './Pagination';

const CATEGORIAS_SERVICO_SUGERIDAS = [
  'Alimentação',
  'Gastronomia',
  'Manutenção',
  'Costura e Moda',
  'Tecnologia',
  'Beleza',
  'Consultoria'
];

function formatarPreco(valor?: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(Number(valor || 0));
}

interface CatalogoServicosProps {
  empreendedorFiltro: EmpreendedorFiltro | null;
  onSelecionarEmpreendedor: (emp: EmpreendedorFiltro) => void;
  onLimparEmpreendedor: () => void;
  podeVoltarMural: boolean;
  muralTemFiltro: boolean;
  onVoltarMural: () => void;
}

export function CatalogoServicos({
  empreendedorFiltro,
  onSelecionarEmpreendedor,
  onLimparEmpreendedor,
  podeVoltarMural,
  muralTemFiltro,
  onVoltarMural
}: CatalogoServicosProps) {
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [filtros, setFiltros] = useState({ busca: '', categoria: '' });
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState<PaginaResponse<Servico>>({
    content: [],
    page: 0,
    totalPages: 0,
    totalElements: 0
  });
  const [sugestoes, setSugestoes] = useState({
    busca: CATEGORIAS_SERVICO_SUGERIDAS,
    categoria: CATEGORIAS_SERVICO_SUGERIDAS
  });
  const [empreendedorModal, setEmpreendedorModal] = useState<Servico | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    api
      .listarServicos({ page: 0, size: 50 })
      .then((res) => {
        if (!ativo) return;
        const itens = res?.content || [];
        const titulos = itens.map((s) => s.titulo);
        const categoriasReais = itens.map((s) => s.categoria);
        const negocios = itens.map((s) => s.nomeNegocio);

        setSugestoes({
          busca: mergeUnique(titulos, negocios, categoriasReais, CATEGORIAS_SERVICO_SUGERIDAS),
          categoria: mergeUnique(categoriasReais, CATEGORIAS_SERVICO_SUGERIDAS)
        });
      })
      .catch(() => {});

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    setPage(0);
  }, [empreendedorFiltro?.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFiltros((prev) => {
        if (prev.busca === busca && prev.categoria === categoria) {
          return prev;
        }
        setPage(0);
        return { busca, categoria };
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [busca, categoria]);

  useEffect(() => {
    let ativo = true;
    setLoading(true);
    setErro('');

    api
      .listarServicos({
        busca: filtros.busca,
        categoria: filtros.categoria,
        empreendedorId: empreendedorFiltro?.id,
        page,
        size: 12
      })
      .then((res) => {
        if (ativo) setDados(res);
      })
      .catch((err) => {
        if (ativo) setErro(getErrorMessage(err));
      })
      .finally(() => {
        if (ativo) setLoading(false);
      });

    return () => {
      ativo = false;
    };
  }, [filtros, empreendedorFiltro?.id, page]);

  function aplicarImediato(proximo: { busca: string; categoria: string }) {
    setPage(0);
    setFiltros(proximo);
  }

  const temFiltroAtivo = Boolean(busca || categoria || empreendedorFiltro);

  return (
    <section className="section">
      {podeVoltarMural && (
        <div className="back-nav-bar">
          <button type="button" className="btn btn-back" onClick={onVoltarMural}>
            ← {muralTemFiltro ? 'Voltar para sua pesquisa no Mural' : 'Voltar ao Mural'}
          </button>
        </div>
      )}

      <div className="section-header">
        <div>
          <h1>Catálogo de Serviços</h1>
          <p>
            Encontre serviços e acesse os contatos do empreendedor diretamente, sem sair desta aba.
          </p>
        </div>
        {empreendedorFiltro && (
          <div className="active-filter-pill">
            <span>Negócio: {empreendedorFiltro.nomeNegocio}</span>
            <button type="button" onClick={onLimparEmpreendedor}>
              ✕
            </button>
          </div>
        )}
      </div>

      <form
        className="filter-bar filter-bar-3"
        onSubmit={(e) => {
          e.preventDefault();
          aplicarImediato({ busca, categoria });
        }}
      >
        <AutocompleteInput
          placeholder="Buscar serviço, negócio ou bairro..."
          value={busca}
          options={sugestoes.busca}
          onChange={setBusca}
          onSelect={(val: string) => aplicarImediato({ busca: val, categoria })}
        />
        <AutocompleteInput
          placeholder="Filtrar por categoria (clique para ver temas)"
          value={categoria}
          options={sugestoes.categoria}
          onChange={setCategoria}
          onSelect={(val: string) => aplicarImediato({ busca, categoria: val })}
        />
        <div className="filter-actions">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!temFiltroAtivo}
            onClick={() => {
              setBusca('');
              setCategoria('');
              aplicarImediato({ busca: '', categoria: '' });
              onLimparEmpreendedor();
            }}
          >
            Limpar
          </button>
        </div>
      </form>

      {erro && <div className="alert alert-error">{erro}</div>}

      {loading ? (
        <div className="state-box">Filtrando serviços...</div>
      ) : dados.content.length === 0 ? (
        <div className="state-box">Nenhum serviço encontrado para este filtro.</div>
      ) : (
        <>
          <div className="card-grid">
            {dados.content.map((srv) => {
              const whatsUrl = buildWhatsAppUrl(srv.telefone, srv.nomeNegocio);

              return (
                <article key={srv.id} className="card">
                  <div className="card-top">
                    <span className="badge badge-ramo">{srv.categoria}</span>
                    <span className="price-tag">{formatarPreco(srv.preco)}</span>
                  </div>
                  <h2 className="card-title">{srv.titulo}</h2>
                  <p className="card-desc">{srv.descricao}</p>

                  <dl className="meta-list">
                    <div>
                      <dt>Negócio</dt>
                      <dd>{srv.nomeNegocio}</dd>
                    </div>
                    <div>
                      <dt>Atendimento</dt>
                      <dd>{formatTipoAtendimento(srv.tipoAtendimento)}</dd>
                    </div>
                    <div>
                      <dt>Localização</dt>
                      <dd>{srv.localizacao}</dd>
                    </div>
                  </dl>

                  <div className="card-footer card-actions-row">
                    {whatsUrl && (
                      <a
                        href={whatsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp"
                      >
                        WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setEmpreendedorModal(srv)}
                    >
                      Ver empreendedor
                    </button>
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

      <EmpreendedorModal
        empreendedor={empreendedorModal}
        onClose={() => setEmpreendedorModal(null)}
        onFiltrarServicos={onSelecionarEmpreendedor}
      />
    </section>
  );
}
