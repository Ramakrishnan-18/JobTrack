import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const TOKEN_STORAGE_KEY = 'jobtrack_auth_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const extractApiError = (error) => {
  if (error.response?.data) {
    const { message, errors } = error.response.data;
    return {
      status: error.response.status,
      message: message || 'Request failed. Please check your input.',
      errors: Array.isArray(errors) ? errors : [],
    };
  }

  if (error.request) {
    return {
      status: 0,
      message: 'Unable to reach the JobTrack API server. Verify the backend is running.',
      errors: [],
    };
  }

  return {
    status: 0,
    message: error.message || 'An unexpected error occurred.',
    errors: [],
  };
};

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = extractApiError(error);
    error.normalized = normalized;

    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (normalized.status === 401 && !isAuthAttempt && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('jobtrack:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export const healthApi = {
  check: async () => {
    const { data } = await apiClient.get('/health');
    return data.data;
  },
};

export const authApi = {
  register: async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await apiClient.post('/auth/login', payload);
    return data.data;
  },
  me: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data.data;
  },
};

export const applicationsApi = {
  list: async (params = {}) => {
    const { data } = await apiClient.get('/applications', { params });
    return {
      items: data.data || [],
      pagination: data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },

  getById: async (id) => {
    const { data } = await apiClient.get(`/applications/${id}`);
    return data.data;
  },

  create: async (payload) => {
    const { data } = await apiClient.post('/applications', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await apiClient.put(`/applications/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await apiClient.delete(`/applications/${id}`);
    return data.data;
  },

  getStats: async () => {
    const { data } = await apiClient.get('/applications/stats');
    return data.data;
  },
};
