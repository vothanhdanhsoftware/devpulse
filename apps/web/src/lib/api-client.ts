import axios from 'axios';
import { HTTP_HEADERS } from '@devpulse/shared-constants';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'devpulse_access_token',
  WORKSPACE_ID: 'devpulse_workspace_id',
} as const;

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const workspaceId = localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID);
  if (workspaceId) {
    config.headers[HTTP_HEADERS.WORKSPACE_ID] = workspaceId;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
    return Promise.reject(error);
  },
);

export { STORAGE_KEYS };
