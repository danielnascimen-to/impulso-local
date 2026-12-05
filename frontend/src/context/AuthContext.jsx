import { useEffect, useState } from 'react';
import { api, getToken, setToken } from '../services/api';
import { AuthContext } from './useAuth';

function isAdminRole(user) {
  const role = String(user?.role || '').toUpperCase();
  return role === 'ADMIN' || role === 'ROLE_ADMIN';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    api.me()
      .then((me) => setUser(me))
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, senha) {
    const res = await api.login({ email, senha });
    setToken(res.accessToken);
    const me = await api.me();
    setUser(me);
    return me;
  }

  async function register(payload) {
    const res = await api.register(payload);
    setToken(res.accessToken);
    const me = await api.me();
    setUser(me);
    return me;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: isAdminRole(user),
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
