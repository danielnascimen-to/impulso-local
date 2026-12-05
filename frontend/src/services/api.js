const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const TOKEN_KEY = 'impulso_local_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      qs.set(key, String(value).trim());
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error(
      'Não foi possível conectar à API. Se estiver usando o Render, aguarde alguns segundos para a instância acordar.'
    );
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { erro: text };
    }
  }

  if (!response.ok) {
    const error = new Error(data?.erro || `Erro na requisição (${response.status}).`);
    error.status = response.status;
    error.campos = data?.campos || null;
    throw error;
  }

  return data;
}

export const api = {
  baseUrl: API_BASE,

  // Autenticacao
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  me: () => request('/api/auth/me', { auth: true }),

  // Mural publico e area do dono
  listarEmpreendedores: (params) =>
    request(`/api/empreendedores${buildQuery(params)}`),
  buscarEmpreendedorPorId: (id) =>
    request(`/api/empreendedores/${id}`),
  listarMeusEmpreendedores: (params) =>
    request(`/api/empreendedores/meus${buildQuery(params)}`, { auth: true }),
  criarEmpreendedor: (payload) =>
    request('/api/empreendedores', { method: 'POST', body: payload, auth: true }),
  atualizarEmpreendedor: (id, payload) =>
    request(`/api/empreendedores/${id}`, { method: 'PUT', body: payload, auth: true }),
  listarMensagensModeracao: (empreendedorId) =>
    request(`/api/empreendedores/${empreendedorId}/mensagens`, { auth: true }),
  listarResumoMensagens: () =>
    request('/api/mensagens-moderacao/resumo', { auth: true }),
  enviarMensagemModeracao: (empreendedorId, conteudo) =>
    request(`/api/empreendedores/${empreendedorId}/mensagens`, {
      method: 'POST',
      body: { conteudo },
      auth: true
    }),

  // Servicos e Cursos
  listarServicos: (params) =>
    request(`/api/servicos${buildQuery(params)}`),
  listarCursos: (params) =>
    request(`/api/cursos${buildQuery(params)}`),

  // Moderacao (ROLE_ADMIN)
  listarFilaModeracao: (params) =>
    request(`/api/admin/empreendedores${buildQuery(params)}`, { auth: true }),
  moderarEmpreendedor: (id, payload) =>
    request(`/api/admin/empreendedores/${id}/status`, {
      method: 'PATCH',
      body: payload,
      auth: true
    }),

  // Gestao de equipe/usuarios (ROLE_ADMIN)
  listarUsuariosAdmin: (params) =>
    request(`/api/admin/usuarios${buildQuery(params)}`, { auth: true }),
  alterarRoleUsuario: (id, role) =>
    request(`/api/admin/usuarios/${id}/role`, {
      method: 'PATCH',
      body: { role },
      auth: true
    })
};
