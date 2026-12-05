import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { api, getErrorMessage } from '../services/api';
import type { MensagemModeracao } from '../types/api';

interface ChatModeracaoProps {
  empreendedorId: number;
  placeholder?: string;
  onMensagensLidas?: (empreendedorId: number, ultimaMensagemId: number) => void;
}

function formatarDataHora(iso?: string): string {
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

export function ChatModeracao({
  empreendedorId,
  placeholder,
  onMensagensLidas
}: ChatModeracaoProps) {
  const [mensagens, setMensagens] = useState<MensagemModeracao[]>([]);
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastCountRef = useRef(0);

  const carregar = useCallback(
    async ({ silencioso = false }: { silencioso?: boolean } = {}) => {
      if (!silencioso) {
        setLoading(true);
      }
      setErro('');
      try {
        const lista = await api.listarMensagensModeracao(empreendedorId);
        const normalizada = Array.isArray(lista) ? lista : [];
        setMensagens(normalizada);

        if (normalizada.length > 0 && onMensagensLidas) {
          const ultima = normalizada[normalizada.length - 1];
          onMensagensLidas(empreendedorId, ultima.id);
        }
      } catch (err) {
        if (!silencioso) {
          setErro(getErrorMessage(err));
        }
      } finally {
        if (!silencioso) {
          setLoading(false);
        }
      }
    },
    [empreendedorId, onMensagensLidas]
  );

  useEffect(() => {
    lastCountRef.current = 0;
    carregar({ silencioso: false });

    const interval = setInterval(() => {
      if (!document.hidden) {
        carregar({ silencioso: true });
      }
    }, 5000);

    function handleVisibility() {
      if (!document.hidden) {
        carregar({ silencioso: true });
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [carregar]);

  useEffect(() => {
    if (mensagens.length > lastCountRef.current && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
    lastCountRef.current = mensagens.length;
  }, [mensagens]);

  async function handleEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;

    setEnviando(true);
    setErro('');
    try {
      const nova = await api.enviarMensagemModeracao(empreendedorId, limpo);
      setMensagens((prev) => [...prev, nova]);
      setTexto('');
      if (onMensagensLidas && nova?.id) {
        onMensagensLidas(empreendedorId, nova.id);
      }
    } catch (err) {
      setErro(getErrorMessage(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="chat-box">
      <div className="chat-header">
        <strong>Mensagens da solicitação</strong>
        <span className="chat-live-pill">
          <span className="live-dot" />
          Atualização automática
        </span>
      </div>

      {erro && <div className="alert alert-error chat-alert">{erro}</div>}

      <div className="chat-messages" ref={listRef}>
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
              className={
                m.autorAdmin ? 'chat-bubble chat-bubble-admin' : 'chat-bubble chat-bubble-user'
              }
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
