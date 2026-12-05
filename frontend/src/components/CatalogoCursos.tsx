import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../services/api';
import type { Curso, PaginaResponse } from '../types/api';
import { mergeUnique } from '../utils/filterHelpers';
import { AutocompleteInput } from './AutocompleteInput';
import { Pagination } from './Pagination';

const CATEGORIAS_CURSO_SUGERIDAS = [
  'Gestão Financeira',
  'Marketing Digital',
  'Empreendedorismo',
  'Vendas',
  'Tecnologia',
  'Atendimento ao Cliente'
];

export function CatalogoCursos() {
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [filtros, setFiltros] = useState({ busca: '', categoria: '' });
  const [page, setPage] = useState(0);
  const [dados, setDados] = useState<PaginaResponse<Curso>>({
    content: [],
    page: 0,
    totalPages: 0,
    totalElements: 0
  });
  const [sugestoes, setSugestoes] = useState({
    busca: CATEGORIAS_CURSO_SUGERIDAS,
    categoria: CATEGORIAS_CURSO_SUGERIDAS
  });
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    api
      .listarCursos({ page: 0, size: 50 })
      .then((res) => {
        if (!ativo) return;
        const itens = res?.content || [];
        const titulos = itens.map((c) => c.titulo);
        const instrutores = itens.map((c) => c.instrutor);
        const categoriasReais = itens.map((c) => c.categoria);

        setSugestoes({
          busca: mergeUnique(titulos, instrutores, categoriasReais, CATEGORIAS_CURSO_SUGERIDAS),
          categoria: mergeUnique(categoriasReais, CATEGORIAS_CURSO_SUGERIDAS)
        });
      })
      .catch(() => {});

    return () => {
      ativo = false;
    };
  }, []);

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
      .listarCursos({ busca: filtros.busca, categoria: filtros.categoria, page, size: 12 })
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
  }, [filtros, page]);

  function aplicarImediato(proximo: { busca: string; categoria: string }) {
    setPage(0);
    setFiltros(proximo);
  }

  const temFiltroAtivo = Boolean(busca || categoria);

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h1>Cursos e Capacitação</h1>
          <p>Trilhas gratuitas e materiais de apoio para impulsionar pequenos negócios.</p>
        </div>
      </div>

      <form
        className="filter-bar filter-bar-3"
        onSubmit={(e) => {
          e.preventDefault();
          aplicarImediato({ busca, categoria });
        }}
      >
        <AutocompleteInput
          placeholder="Buscar por título, instrutor ou tema..."
          value={busca}
          options={sugestoes.busca}
          onChange={setBusca}
          onSelect={(val) => aplicarImediato({ busca: val, categoria })}
        />
        <AutocompleteInput
          placeholder="Filtrar por categoria (clique para ver temas)"
          value={categoria}
          options={sugestoes.categoria}
          onChange={setCategoria}
          onSelect={(val) => aplicarImediato({ busca, categoria: val })}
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
            }}
          >
            Limpar
          </button>
        </div>
      </form>

      {erro && <div className="alert alert-error">{erro}</div>}

      {loading ? (
        <div className="state-box">Filtrando cursos...</div>
      ) : dados.content.length === 0 ? (
        <div className="state-box">Nenhum curso encontrado.</div>
      ) : (
        <>
          <div className="card-grid">
            {dados.content.map((curso) => (
              <article key={curso.id} className="card">
                <div className="card-top">
                  <span className="badge badge-ramo">{curso.categoria}</span>
                  <span className="badge badge-neutral">{curso.cargaHoraria}h</span>
                </div>
                <h2 className="card-title">{curso.titulo}</h2>
                <p className="card-subtitle">Instrutor: {curso.instrutor}</p>
                <p className="card-desc">{curso.descricao}</p>
                <div className="card-footer">
                  <a
                    className="btn btn-secondary"
                    href={curso.linkAcesso}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Acessar curso
                  </a>
                </div>
              </article>
            ))}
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
