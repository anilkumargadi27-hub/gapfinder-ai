import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gapfinder_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirect to login if token expired
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect on login check
      if (!error.config.url.includes('/auth/login') && !error.config.url.includes('/auth/me')) {
        localStorage.removeItem('gapfinder_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
