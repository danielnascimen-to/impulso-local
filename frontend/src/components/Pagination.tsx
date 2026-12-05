interface PaginationProps {
  page: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  onPageChange
}: PaginationProps) {
  if (!totalPages || totalPages <= 1) {
    return (
      <div className="pagination-meta">
        <span>{totalElements} registro(s) encontrado(s)</span>
      </div>
    );
  }

  return (
    <div className="pagination">
      <button
        className="btn btn-ghost"
        disabled={page <= 0}
        onClick={() => onPageChange(page - 1)}
      >
        Anterior
      </button>
      <span className="pagination-info">
        Página {page + 1} de {totalPages} ({totalElements} no total)
      </span>
      <button
        className="btn btn-ghost"
        disabled={page + 1 >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Próxima
      </button>
    </div>
  );
}
