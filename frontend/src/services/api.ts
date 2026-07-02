import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL?.trim() || '';

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getImageUrl(imageUrl?: string | null): string {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http')) return imageUrl;
  return `${API_URL}${imageUrl}`;
}

export const usersApi = {
  list: (active?: boolean) => api.get('/users', { params: active !== undefined ? { active } : {} }),
  getById: (id: string) => api.get(`/users/${id}`),
  create: (data: { name: string; phone?: string }) => api.post('/users', data),
  update: (id: string, data: { name: string; phone?: string }) => api.put(`/users/${id}`, data),
  remove: (id: string) => api.delete(`/users/${id}`),
  toggleActive: (id: string) => api.patch(`/users/${id}/toggle-active`),
};

export const categoriesApi = {
  list: () => api.get('/categories'),
  create: (data: { name: string }) => api.post('/categories', data),
  update: (id: string, data: { name: string }) => api.put(`/categories/${id}`, data),
  remove: (id: string) => api.delete(`/categories/${id}`),
  toggleActive: (id: string) => api.patch(`/categories/${id}/toggle-active`),
};

export const productsApi = {
  list: (params?: { active?: boolean; categoryId?: string }) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: FormData) =>
    api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: string, data: FormData) =>
    api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id: string) => api.delete(`/products/${id}`),
  toggleActive: (id: string) => api.patch(`/products/${id}/toggle-active`),
  updateStock: (id: string, quantity: number) => api.patch(`/products/${id}/stock`, { quantity }),
};

export const salesApi = {
  list: (params?: { startDate?: string; endDate?: string; userId?: string; productId?: string }) =>
    api.get('/sales', { params }),
  getById: (id: string) => api.get(`/sales/${id}`),
  create: (data: { userId: string; items: { productId: string; quantity: number }[] }) =>
    api.post('/sales', data),
};

export const authApi = {
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export const settingsApi = {
  getNotifications: () => api.get('/settings/notifications'),
  updateNotifications: (data: { natyCampaignEnabled: boolean }) => api.put('/settings/notifications', data),
};
