import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import type { MensagemResumo, NotificacaoItem, UsuarioMe } from '../types/api';

type SeenMap = Record<number, number>;

interface UseNotificationsParams {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: UsuarioMe | null;
}

interface NovaNotificacaoInput {
  tipo?: NotificacaoItem['tipo'];
  titulo: string;
  autor?: string;
  descricao: string;
  acao?: NotificacaoItem['acao'];
  exibirToast?: boolean;
}

function readSeenMap(storageKey: string | null): SeenMap {
  if (!storageKey) return {};
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as SeenMap) : {};
  } catch {
    return {};
  }
}

function saveSeenMap(storageKey: string | null, map: SeenMap): void {
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // Ignora falha de quota do navegador
  }
}

export function useNotifications({ isAuthenticated, isAdmin, user }: UseNotificationsParams) {
  const userKey = user?.id ?? user?.email ?? user?.nome ?? null;
  const storageKey = userKey
    ? `impulso_local_notif_seen_${String(userKey).toLowerCase()}`
    : null;

  const [chatNotifications, setChatNotifications] = useState<NotificacaoItem[]>([]);
  const [localNotifications, setLocalNotifications] = useState<NotificacaoItem[]>([]);
  const [toast, setToast] = useState<NotificacaoItem | null>(null);

  const initializedRef = useRef<boolean>(false);
  const knownIdsRef = useRef<SeenMap>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    setToast(null);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback((item: NotificacaoItem) => {
    setToast(item);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 8000);
  }, []);

  const adicionarNotificacao = useCallback(
    ({
      tipo = 'ALERTA',
      titulo,
      autor = 'Sistema',
      descricao,
      acao = null,
      exibirToast = true
    }: NovaNotificacaoInput) => {
      const nova: NotificacaoItem = {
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
    (empreendedorId: number, ultimaMensagemId: number) => {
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
          n.empreendedorId === empreendedorId &&
          (n.ultimaMensagemId ?? 0) <= ultimaMensagemId
            ? { ...n, lida: true }
            : n
        )
      );
    },
    [storageKey]
  );

  const marcarNotificacaoComoLida = useCallback(
    (notif: NotificacaoItem | null) => {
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
      const lista: MensagemResumo[] = await api.listarResumoMensagens();
      if (!Array.isArray(lista)) return;

      const seenMap = readSeenMap(storageKey);
      const proximas: NotificacaoItem[] = [];
      let novaParaToast: NotificacaoItem | null = null;

      for (const item of lista) {
        const veioDoOutroLado = isAdmin
          ? !item.ultimoAutorAdmin
          : Boolean(item.ultimoAutorAdmin);

        if (!veioDoOutroLado) continue;

        const seenId = Number(seenMap[item.empreendedorId] || 0);
        const prevKnownId = Number(knownIdsRef.current[item.empreendedorId] || 0);
        const lida = item.ultimaMensagemId <= seenId;

        const notif: NotificacaoItem = {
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
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[Notificações] Falha ao consultar resumo de mensagens:', msg);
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
    const map: Record<number, NotificacaoItem> = {};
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
