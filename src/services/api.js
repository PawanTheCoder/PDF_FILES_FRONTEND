import axios from 'axios';

// Use Vite environment variable when provided (set VITE_API_URL during build or runtime),
// otherwise fall back to the local development API URL.
// http://localhost:8080/api
const API_BASE_URL = import.meta?.env?.VITE_API_URL || 'https://pdf-files-backend-3.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Container API
export const containerAPI = {
  getAll: () => api.get('/containers'),
  getById: (id) => api.get(`/containers/${id}`),
  create: (container) => api.post('/containers', container),
  update: (id, container) => api.put(`/containers/${id}`, container),
  delete: (id) => api.delete(`/containers/${id}`),
};

// File API
export const fileAPI = {
  getByContainer: (containerId) => api.get(`/files/container/${containerId}`),
  upload: (containerId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/files/upload/${containerId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  download: (fileId) => api.get(`/files/download/${fileId}`, { responseType: 'blob' }),
  delete: (fileId) => api.delete(`/files/${fileId}`),
};

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password }),
};

export default api;