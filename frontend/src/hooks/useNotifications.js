import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';

function readSeenMap(storageKey) {
  if (!storageKey) return {};
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSeenMap(storageKey, map) {
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // Ignora falha de quota do navegador
  }
}

export function useNotifications({ isAuthenticated, isAdmin, user }) {
  const userKey = user?.id ?? user?.email ?? user?.nome ?? null;
  const storageKey = userKey
    ? `impulso_local_notif_seen_${String(userKey).toLowerCase()}`
    : null;

  const [chatNotifications, setChatNotifications] = useState([]);
  const [localNotifications, setLocalNotifications] = useState([]);
  const [toast, setToast] = useState(null);

  const initializedRef = useRef(false);
  const knownIdsRef = useRef({});
  const toastTimerRef = useRef(null);

  const dismissToast = useCallback(() => {
    setToast(null);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback((item) => {
    setToast(item);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 8000);
  }, []);

  // Ponto de extensao para futuras notificacoes (alertas, status, sistema)
  const adicionarNotificacao = useCallback(
    ({ tipo = 'ALERTA', titulo, autor = 'Sistema', descricao, acao = null, exibirToast = true }) => {
      const nova = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tipo,
        titulo,
        autor,
        descricao,
        criadoEm: new Date().toISOString(),
        lida: false,
        acao
      };
      setLocalNotifications((prev) => [nova, ...prev].slice(0, 30));
      if (exibirToast) {
        showToast(nova);
      }
    },
    [showToast]
  );

  const marcarChatComoLido = useCallback(
    (empreendedorId, ultimaMensagemId) => {
      if (!storageKey || !empreendedorId || !ultimaMensagemId) return;

      const atual = readSeenMap(storageKey);
      const anterior = Number(atual[empreendedorId] || 0);
      if (ultimaMensagemId > anterior) {
        atual[empreendedorId] = ultimaMensagemId;
        saveSeenMap(storageKey, atual);
      }

      knownIdsRef.current[empreendedorId] = Math.max(
        Number(knownIdsRef.current[empreendedorId] || 0),
        ultimaMensagemId
      );

      setChatNotifications((prev) =>
        prev.map((n) =>
          n.empreendedorId === empreendedorId && n.ultimaMensagemId <= ultimaMensagemId
            ? { ...n, lida: true }
            : n
        )
      );
    },
    [storageKey]
  );

  const marcarNotificacaoComoLida = useCallback(
    (notif) => {
      if (!notif) return;
      if (notif.tipo === 'MENSAGEM' && notif.empreendedorId && notif.ultimaMensagemId) {
        marcarChatComoLido(notif.empreendedorId, notif.ultimaMensagemId);
        return;
      }
      setLocalNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, lida: true } : n))
      );
    },
    [marcarChatComoLido]
  );

  const marcarTodasComoLidas = useCallback(() => {
    if (storageKey) {
      const atual = readSeenMap(storageKey);
      for (const n of chatNotifications) {
        if (n.empreendedorId && n.ultimaMensagemId) {
          atual[n.empreendedorId] = Math.max(
            Number(atual[n.empreendedorId] || 0),
            n.ultimaMensagemId
          );
          knownIdsRef.current[n.empreendedorId] = atual[n.empreendedorId];
        }
      }
      saveSeenMap(storageKey, atual);
    }

    setChatNotifications((prev) => prev.map((n) => ({ ...n, lida: true })));
    setLocalNotifications((prev) => prev.map((n) => ({ ...n, lida: true })));
    dismissToast();
  }, [storageKey, chatNotifications, dismissToast]);

  const verificarResumo = useCallback(async () => {
    if (!isAuthenticated || !storageKey) return;

    try {
      const lista = await api.listarResumoMensagens();
      if (!Array.isArray(lista)) return;

      const seenMap = readSeenMap(storageKey);
      const proximas = [];
      let novaParaToast = null;

      for (const item of lista) {
        const veioDoOutroLado = isAdmin
          ? !item.ultimoAutorAdmin
          : Boolean(item.ultimoAutorAdmin);

        if (!veioDoOutroLado) continue;

        const seenId = Number(seenMap[item.empreendedorId] || 0);
        const prevKnownId = Number(knownIdsRef.current[item.empreendedorId] || 0);
        const lida = item.ultimaMensagemId <= seenId;

        const notif = {
          id: `msg-${item.empreendedorId}-${item.ultimaMensagemId}`,
          tipo: 'MENSAGEM',
          empreendedorId: item.empreendedorId,
          ultimaMensagemId: item.ultimaMensagemId,
          titulo: `Nova mensagem • ${item.nomeNegocio}`,
          autor: item.ultimoAutorNome,
          descricao: item.previaConteudo,
          criadoEm: item.criadoEm,
          lida,
          acao: {
            tab: isAdmin ? 'moderacao' : 'meus',
            empreendedorId: item.empreendedorId
          }
        };

        proximas.push(notif);

        if (!lida && initializedRef.current && item.ultimaMensagemId > prevKnownId) {
          novaParaToast = notif;
        }

        if (item.ultimaMensagemId > prevKnownId) {
          knownIdsRef.current[item.empreendedorId] = item.ultimaMensagemId;
        }
      }

      initializedRef.current = true;
      setChatNotifications(proximas);

      if (novaParaToast) {
        showToast(novaParaToast);
      }
    } catch (err) {
      console.warn('[Notificações] Falha ao consultar resumo de mensagens:', err?.message || err);
    }
  }, [isAuthenticated, isAdmin, storageKey, showToast]);

  useEffect(() => {
    initializedRef.current = false;
    knownIdsRef.current = {};
    setChatNotifications([]);
    setLocalNotifications([]);
    dismissToast();

    if (!isAuthenticated || !storageKey) return;

    verificarResumo();

    const interval = setInterval(() => {
      if (!document.hidden) {
        verificarResumo();
      }
    }, 6000);

    function handleFocusOrVisibility() {
      if (!document.hidden) {
        verificarResumo();
      }
    }

    document.addEventListener('visibilitychange', handleFocusOrVisibility);
    window.addEventListener('focus', handleFocusOrVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleFocusOrVisibility);
      window.removeEventListener('focus', handleFocusOrVisibility);
    };
  }, [isAuthenticated, storageKey, verificarResumo, dismissToast]);

  const notifications = useMemo(() => {
    return [...localNotifications, ...chatNotifications].sort(
      (a, b) => new Date(b.criadoEm || 0).getTime() - new Date(a.criadoEm || 0).getTime()
    );
  }, [localNotifications, chatNotifications]);

  const unreadMap = useMemo(() => {
    const map = {};
    for (const n of chatNotifications) {
      if (!n.lida && n.empreendedorId) {
        map[n.empreendedorId] = n;
      }
    }
    return map;
  }, [chatNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.lida).length,
    [notifications]
  );

  return {
    notifications,
    unreadMap,
    unreadCount,
    toast,
    dismissToast,
    marcarChatComoLido,
    marcarNotificacaoComoLida,
    marcarTodasComoLidas,
    adicionarNotificacao
  };
}
