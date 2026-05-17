import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env as any).VITE_API_URL || 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('foodtrail-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Debug logging for requests
  try {
    // eslint-disable-next-line no-console
    console.debug('[api] request]', config.method?.toUpperCase(), config.url, { headers: config.headers, data: config.data });
  } catch (e) {}
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => {
    try {
      // eslint-disable-next-line no-console
      console.debug('[api] response]', response.config.url, response.status, response.data);
    } catch (e) {}
    return response;
  },
  (error) => {
    try {
      // eslint-disable-next-line no-console
      console.debug('[api] response error]', error.config?.url, error.response?.status, error.response?.data);
    } catch (e) {}
    if (error.response?.status === 401) {
      localStorage.removeItem('foodtrail-token');
      // Don't redirect here, let the store handle it
    }
    return Promise.reject(error);
  }
);


export default api;
