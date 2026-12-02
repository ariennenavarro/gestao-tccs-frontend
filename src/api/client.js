export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(status, data) {
    super(formatError(data) || `Erro ${status}`);
    this.status = status;
    this.data = data;
  }
}

// Erros de validação do DRF vêm no formato {campo: ["mensagem"]}
function formatError(data) {
  if (!data) return '';
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([campo, msgs]) => `${campo}: ${[].concat(msgs).join(' ')}`)
    .join(' | ');
}

async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const options = { method, headers: {} };
  if (body instanceof FormData) {
    options.body = body;
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new ApiError(0, 'Não foi possível conectar à API. Verifique se o backend está rodando.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

export const api = {
  get: (path, params) => request(path, { params }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export function createResource(endpoint) {
  return {
    list: (params) => api.get(`/${endpoint}/`, params),
    get: (id) => api.get(`/${endpoint}/${id}/`),
    create: (data) => api.post(`/${endpoint}/`, data),
    update: (id, data) => api.put(`/${endpoint}/${id}/`, data),
    patch: (id, data) => api.patch(`/${endpoint}/${id}/`, data),
    remove: (id) => api.delete(`/${endpoint}/${id}/`),
  };
}

export const unidadesApi = createResource('unidades-academicas');
export const departamentosApi = createResource('departamentos');
export const cursosApi = createResource('cursos');
export const alunosApi = createResource('alunos');
export const professoresApi = createResource('professores');
export const tccsApi = {
  ...createResource('tccs'),
  alterarStatus: (id, status) => api.patch(`/tccs/${id}/`, { status }),
};
