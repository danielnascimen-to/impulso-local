import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { Navbar } from './components/Navbar';
import { MuralEmpreendedores } from './components/MuralEmpreendedores';
import { CatalogoServicos } from './components/CatalogoServicos';
import { CatalogoCursos } from './components/CatalogoCursos';
import { MeusNegocios } from './components/MeusNegocios';
import { PainelModeracao } from './components/PainelModeracao';
import { AuthModal } from './components/AuthModal';
import { api } from './services/api';

function AppContent() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('mural');
  const [authOpen, setAuthOpen] = useState(false);
  const [empreendedorServicos, setEmpreendedorServicos] = useState(null);

  function handleVerServicos(emp) {
    setEmpreendedorServicos(emp);
    setActiveTab('servicos');
  }

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="container main-content">
        {loading ? (
          <div className="state-box">Verificando sessão...</div>
        ) : (
          <>
            {activeTab === 'mural' && (
              <MuralEmpreendedores onVerServicos={handleVerServicos} />
            )}
            {activeTab === 'servicos' && (
              <CatalogoServicos
                empreendedorFiltro={empreendedorServicos}
                onSelecionarEmpreendedor={(emp) => setEmpreendedorServicos(emp)}
                onLimparEmpreendedor={() => setEmpreendedorServicos(null)}
              />
            )}
            {activeTab === 'cursos' && <CatalogoCursos />}
            {activeTab === 'meus' && isAuthenticated && <MeusNegocios />}
            {activeTab === 'moderacao' && isAdmin && <PainelModeracao />}
          </>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>Impulso Local — Economia Local, Serviços e Capacitação</span>
          <span className="api-hint">API: {api.baseUrl}</span>
        </div>
      </footer>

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
