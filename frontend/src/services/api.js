
import axios from 'axios';

const API = axios.create({
  // Keep browser requests on the frontend origin. In development Vite proxies
  // /api to the backend, so the backend port is never duplicated here.
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;
