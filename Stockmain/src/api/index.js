// Android emulator: 10.0.2.2 maps to your machine's localhost
// Physical device: use your machine's local network IP (e.g. http://192.168.x.x:8000)
const BASE_URL = 'http://10.0.2.2:8000';

const fetchWithTimeout = (url, options = {}, ms = 8000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, {...options, signal: controller.signal})
    .finally(() => clearTimeout(timer));
};

export const api = {
  signup: async data => {
    const res = await fetchWithTimeout(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Signup failed');
    return json;
  },

  signin: async data => {
    const res = await fetchWithTimeout(`${BASE_URL}/auth/signin`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Sign in failed');
    return json;
  },

  addStock: async formData => {
    const res = await fetchWithTimeout(`${BASE_URL}/stocks/add`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to add stock');
    return json;
  },

  listStocks: async userId => {
    const res = await fetchWithTimeout(`${BASE_URL}/stocks/list/${userId}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to load stocks');
    return json;
  },

  updateStock: async (stockId, price, quantity) => {
    const form = new FormData();
    form.append('price', String(price));
    form.append('quantity', String(quantity));
    const res = await fetchWithTimeout(`${BASE_URL}/stocks/update/${stockId}`, {
      method: 'PUT',
      body: form,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Update failed');
    return json;
  },

  stockHistory: async stockId => {
    const res = await fetchWithTimeout(`${BASE_URL}/stocks/history/${stockId}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Failed to load history');
    return json;
  },

  deleteStock: async stockId => {
    const res = await fetchWithTimeout(`${BASE_URL}/stocks/delete/${stockId}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail || 'Delete failed');
    return json;
  },

  imageUrl: path => (path ? `${BASE_URL}${path}` : null),
};
