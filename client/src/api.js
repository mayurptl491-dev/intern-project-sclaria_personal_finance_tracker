const BASE_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:5000'}/api`;
const TOKEN_KEY = 'ft_token';

export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (value) => localStorage.setItem(TOKEN_KEY, value),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

async function send(path, { method = 'GET', body } = {}) {
  const current = token.get();
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(current && { Authorization: `Bearer ${current}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && current) onUnauthorized();
    throw Object.assign(new Error(data.message ?? 'Request failed'), { status: response.status });
  }
  return response;
}

const json = async (path, options) => {
  const response = await send(path, options);
  return response.status === 204 ? null : response.json();
};

export const api = {
  register: (body) => json('/auth/register', { method: 'POST', body }),
  login: (body) => json('/auth/login', { method: 'POST', body }),
  me: () => json('/auth/me'),
  setBudget: (monthlyBudget) => json('/auth/budget', { method: 'PUT', body: { monthlyBudget } }),
  listTransactions: () => json('/transactions'),
  addTransaction: (body) => json('/transactions', { method: 'POST', body }),
  deleteTransaction: (id) => json(`/transactions/${id}`, { method: 'DELETE' }),
  exportCsv: async (filters) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    return (await send(`/transactions/export?${query}`)).blob();
  },
};
