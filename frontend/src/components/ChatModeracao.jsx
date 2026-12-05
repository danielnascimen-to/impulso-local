import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

function formatarDataHora(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function ChatModeracao({ empreendedorId, placeholder }) {
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const lista = await api.listarMensagensModeracao(empreendedorId);
      setMensagens(Array.isArray(lista) ? lista : []);
    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  }, [empreendedorId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function handleEnviar(e) {
    e.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;

    setEnviando(true);
    setErro('');
    try {
      const nova = await api.enviarMensagemModeracao(empreendedorId, limpo);
      setMensagens((prev) => [...prev, nova]);
      setTexto('');
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="chat-box">
      <div className="chat-header">
        <strong>Mensagens da solicitação</strong>
        <button
          type="button"
          className="btn-link-refresh"
          onClick={carregar}
          disabled={loading}
        >
          Atualizar
        </button>
      </div>

      {erro && <div className="alert alert-error chat-alert">{erro}</div>}

      <div className="chat-messages">
        {loading ? (
          <div className="chat-empty">Carregando histórico...</div>
        ) : mensagens.length === 0 ? (
          <div className="chat-empty">
            Nenhuma mensagem ainda. Use o campo abaixo para conversar sobre esta análise.
          </div>
        ) : (
          mensagens.map((m) => (
            <div
              key={m.id}
              className={m.autorAdmin ? 'chat-bubble chat-bubble-admin' : 'chat-bubble chat-bubble-user'}
            >
              <div className="chat-meta">
                <span>
                  {m.autorNome}{' '}
                  {m.autorAdmin && <span className="badge badge-admin">MODERAÇÃO</span>}
                </span>
                <span>{formatarDataHora(m.criadoEm)}</span>
              </div>
              <p className="chat-text">{m.conteudo}</p>
            </div>
          ))
        )}
      </div>

      <form className="chat-form" onSubmit={handleEnviar}>
        <input
          type="text"
          maxLength={1000}
          placeholder={placeholder || 'Escreva uma mensagem...'}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={enviando || !texto.trim()}
        >
          {enviando ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </div>
  );
}
