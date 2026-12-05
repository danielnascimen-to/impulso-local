import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { useNotifications } from './hooks/useNotifications';
import { useTheme } from './hooks/useTheme';
import { BrandLogo } from './components/BrandLogo';
import { Navbar } from './components/Navbar';
import { MuralEmpreendedores } from './components/MuralEmpreendedores';
import { CatalogoServicos } from './components/CatalogoServicos';
import { CatalogoCursos } from './components/CatalogoCursos';
import { MeusNegocios } from './components/MeusNegocios';
import { PainelModeracao } from './components/PainelModeracao';
import { PainelUsuariosAdmin } from './components/PainelUsuariosAdmin';
import { AuthModal } from './components/AuthModal';
import { api } from './services/api';
import type { EmpreendedorFiltro, MuralState, NotificacaoItem } from './types/api';
import { pathToTab, TAB_TO_PATH, type AppTab } from './utils/routeHelpers';

const MURAL_STORAGE_KEY = 'impulso_local_mural_state';
const INITIAL_MURAL_STATE: MuralState = {
  busca: '',
  ramo: '',
  localizacao: '',
  tipoAtendimento: '',
  page: 0
};

function loadInitialMuralState(): MuralState {
  try {
    const raw = sessionStorage.getItem(MURAL_STORAGE_KEY);
    if (!raw) return INITIAL_MURAL_STATE;
    return { ...INITIAL_MURAL_STATE, ...(JSON.parse(raw) as Partial<MuralState>) };
  } catch {
    return INITIAL_MURAL_STATE;
  }
}

function AppContent() {
  const { user, isAuthenticated, isAdmin, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AppTab>(() => pathToTab(window.location.pathname));
  const [authOpen, setAuthOpen] = useState(false);
  const [empreendedorServicos, setEmpreendedorServicos] = useState<EmpreendedorFiltro | null>(
    null
  );
  const [muralState, setMuralState] = useState<MuralState>(loadInitialMuralState);
  const [origemMural, setOrigemMural] = useState(false);
  const [chatAbrirId, setChatAbrirId] = useState<number | null>(null);

  const {
    notifications,
    unreadMap,
    unreadCount,
    toast,
    dismissToast,
    marcarChatComoLido,
    marcarNotificacaoComoLida,
    marcarTodasComoLidas
  } = useNotifications({
    isAuthenticated,
    isAdmin,
    user
  });

  const navigate = useCallback((tab: AppTab, { replace = false }: { replace?: boolean } = {}) => {
    const nextPath = TAB_TO_PATH[tab] || '/mural';
    if (window.location.pathname !== nextPath) {
      if (replace) {
        window.history.replaceState({}, '', nextPath);
      } else {
        window.history.pushState({}, '', nextPath);
      }
    }
    setActiveTab(tab);
  }, []);

  useEffect(() => {
    function handlePopState() {
      setActiveTab(pathToTab(window.location.pathname));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(MURAL_STORAGE_KEY, JSON.stringify(muralState));
    } catch {
      // Ignora indisponibilidade de sessionStorage
    }
  }, [muralState]);

  const muralTemFiltro = Boolean(
    muralState.busca ||
      muralState.ramo ||
      muralState.localizacao ||
      muralState.tipoAtendimento
  );

  function handleVerServicos(emp: EmpreendedorFiltro) {
    setEmpreendedorServicos(emp);
    setOrigemMural(true);
    navigate('servicos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleVoltarAoMural() {
    setOrigemMural(false);
    navigate('mural');
  }

  function handleAbrirNotificacao(notif: NotificacaoItem) {
    marcarNotificacaoComoLida(notif);
    dismissToast();
    if (notif?.acao?.empreendedorId) {
      setChatAbrirId(notif.acao.empreendedorId);
    }
    if (notif?.acao?.tab) {
      navigate(notif.acao.tab as AppTab);
    }
  }

  const consumeChatInicial = useCallback(() => {
    setChatAbrirId(null);
  }, []);

  const precisaLogin =
    (activeTab === 'meus' && !isAuthenticated) ||
    ((activeTab === 'moderacao' || activeTab === 'usuarios') && !isAdmin);

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        notifications={notifications}
        unreadCount={unreadCount}
        onSelectNotification={handleAbrirNotificacao}
        onMarkAllRead={marcarTodasComoLidas}
        onChangeTab={(tab) => {
          if (tab !== 'servicos') {
            setOrigemMural(false);
          }
          navigate(tab);
        }}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="container main-content">
        {loading ? (
          <div className="state-box">Verificando sessão...</div>
        ) : precisaLogin ? (
          <div className="state-box restricted-box">
            <p>
              {isAuthenticated
                ? 'Esta área é restrita a administradores.'
                : 'Faça login para acessar esta página.'}
            </p>
            <div className="restricted-actions">
              {!isAuthenticated && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setAuthOpen(true)}
                >
                  Entrar
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate('mural', { replace: true })}
              >
                Ir para o Mural
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'mural' && (
              <MuralEmpreendedores
                estado={muralState}
                onChangeEstado={setMuralState}
                onVerServicos={handleVerServicos}
              />
            )}
            {activeTab === 'servicos' && (
              <CatalogoServicos
                empreendedorFiltro={empreendedorServicos}
                onSelecionarEmpreendedor={(emp) => setEmpreendedorServicos(emp)}
                onLimparEmpreendedor={() => setEmpreendedorServicos(null)}
                podeVoltarMural={origemMural}
                muralTemFiltro={muralTemFiltro}
                onVoltarMural={handleVoltarAoMural}
              />
            )}
            {activeTab === 'cursos' && <CatalogoCursos />}
            {activeTab === 'meus' && isAuthenticated && (
              <MeusNegocios
                unreadMap={unreadMap}
                onMarcarLida={marcarChatComoLido}
                chatInicialId={chatAbrirId}
                onConsumeChatInicial={consumeChatInicial}
              />
            )}
            {activeTab === 'moderacao' && isAdmin && (
              <PainelModeracao
                unreadMap={unreadMap}
                onMarcarLida={marcarChatComoLido}
                chatInicialId={chatAbrirId}
                onConsumeChatInicial={consumeChatInicial}
              />
            )}
            {activeTab === 'usuarios' && isAdmin && <PainelUsuariosAdmin />}
          </>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <BrandLogo size={24} />
            <span className="footer-tagline">O melhor do seu bairro, a um toque.</span>
          </div>
          <span className="api-hint">API: {api.baseUrl}</span>
        </div>
      </footer>

      {toast && (
        <div className="toast-alert" role="status" aria-live="polite">
          <div className="toast-header">
            <strong>{toast.titulo}</strong>
            <button
              type="button"
              className="toast-close"
              onClick={dismissToast}
              aria-label="Fechar aviso"
            >
              ✕
            </button>
          </div>
          <p className="toast-body">
            {toast.autor ? <span>{toast.autor}: </span> : null}
            {toast.descricao}
          </p>
          {toast.acao && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleAbrirNotificacao(toast)}
            >
              Abrir conversa
            </button>
          )}
        </div>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
