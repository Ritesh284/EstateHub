import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT from localStorage to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('estatehub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Clear stale token cleanly on 401 from protected endpoints
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error?.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
    if (error?.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem('estatehub_token');
    }
    return Promise.reject(error);
  }
);

// Extract readable API error message
export const getApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please make sure the backend API is running.';
  }
  return error?.message || fallback;
};

// Resolve property image path (supports /uploads/..., /images/..., and external URLs)
export const resolveImageUrl = (imgPath) => {
  if (!imgPath) return '/images/hero-residence.jpg';
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
    return imgPath;
  }
  if (imgPath.startsWith('/uploads/')) {
    return `${SERVER_ORIGIN}${imgPath}`;
  }
  return imgPath;
};

export default api;
