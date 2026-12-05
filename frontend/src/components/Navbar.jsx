import { useAuth } from '../context/useAuth';

export function Navbar({ activeTab, onChangeTab, onOpenAuth }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="brand" onClick={() => onChangeTab('mural')}>
          <span className="brand-dot" />
          <span>Impulso Local</span>
        </button>

        <nav className="nav-links" aria-label="Navegação principal">
          <button
            className={activeTab === 'mural' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => onChangeTab('mural')}
          >
            Mural
          </button>
          <button
            className={activeTab === 'servicos' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => onChangeTab('servicos')}
          >
            Serviços
          </button>
          <button
            className={activeTab === 'cursos' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => onChangeTab('cursos')}
          >
            Cursos
          </button>
          {isAuthenticated && (
            <button
              className={activeTab === 'meus' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => onChangeTab('meus')}
            >
              Meus Negócios
            </button>
          )}
          {isAdmin && (
            <>
              <button
                className={
                  activeTab === 'moderacao' ? 'nav-btn active admin-tab' : 'nav-btn admin-tab'
                }
                onClick={() => onChangeTab('moderacao')}
              >
                Moderação
              </button>
              <button
                className={
                  activeTab === 'usuarios' ? 'nav-btn active admin-tab' : 'nav-btn admin-tab'
                }
                onClick={() => onChangeTab('usuarios')}
              >
                Equipe
              </button>
            </>
          )}
        </nav>

        <div className="nav-auth">
          {isAuthenticated ? (
            <>
              <div className="user-pill">
                <span className="user-name">{user.nome}</span>
                {isAdmin && <span className="badge badge-admin">ADMIN</span>}
              </div>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  logout();
                  if (
                    activeTab === 'meus' ||
                    activeTab === 'moderacao' ||
                    activeTab === 'usuarios'
                  ) {
                    onChangeTab('mural');
                  }
                }}
              >
                Sair
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={onOpenAuth}>
              Entrar / Cadastrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
