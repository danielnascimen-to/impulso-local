import { useCallback, useEffect, useRef, useState } from 'react';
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

export function useChatAlerts({ isAuthenticated, isAdmin, user }) {
  const storageKey = user?.email
    ? `impulso_local_chat_seen_${String(user.email).toLowerCase()}`
    : null;

  const [unreadMap, setUnreadMap] = useState({});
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

  const marcarComoLida = useCallback(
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

      setUnreadMap((prev) => {
        if (!prev[empreendedorId]) return prev;
        const next = { ...prev };
        delete next[empreendedorId];
        return next;
      });
    },
    [storageKey]
  );

  const verificarResumo = useCallback(async () => {
    if (!isAuthenticated || !storageKey) return;

    try {
      const lista = await api.listarResumoMensagens();
      if (!Array.isArray(lista)) return;

      const seenMap = readSeenMap(storageKey);
      const nextUnread = {};
      let novaParaToast = null;

      for (const item of lista) {
        const veioDoOutroLado = isAdmin
          ? !item.ultimoAutorAdmin
          : Boolean(item.ultimoAutorAdmin);

        if (!veioDoOutroLado) continue;

        const seenId = Number(seenMap[item.empreendedorId] || 0);
        const prevKnownId = Number(knownIdsRef.current[item.empreendedorId] || 0);

        if (item.ultimaMensagemId > seenId) {
          nextUnread[item.empreendedorId] = item;

          if (initializedRef.current && item.ultimaMensagemId > prevKnownId) {
            novaParaToast = item;
          }
        }

        if (item.ultimaMensagemId > prevKnownId) {
          knownIdsRef.current[item.empreendedorId] = item.ultimaMensagemId;
        }
      }

      initializedRef.current = true;
      setUnreadMap(nextUnread);

      if (novaParaToast) {
        setToast(novaParaToast);
        if (toastTimerRef.current) {
          clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = setTimeout(() => {
          setToast(null);
          toastTimerRef.current = null;
        }, 8000);
      }
    } catch {
      // Ignora erro silencioso de rede ou rate limit no polling
    }
  }, [isAuthenticated, isAdmin, storageKey]);

  useEffect(() => {
    initializedRef.current = false;
    knownIdsRef.current = {};
    setUnreadMap({});
    dismissToast();

    if (!isAuthenticated || !storageKey) return;

    verificarResumo();

    const interval = setInterval(() => {
      if (!document.hidden) {
        verificarResumo();
      }
    }, 15000);

    function handleVisibility() {
      if (!document.hidden) {
        verificarResumo();
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAuthenticated, storageKey, verificarResumo, dismissToast]);

  return {
    unreadMap,
    unreadCount: Object.keys(unreadMap).length,
    toast,
    dismissToast,
    marcarComoLida
  };
}
