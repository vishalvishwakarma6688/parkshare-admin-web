import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_ENDPOINTS, APP_CONFIG } from '@/constants';
import { useAuthStore } from '@/store';
import type { ApiResponse, AuthTokens } from '@/types';

export const apiClient = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: APP_CONFIG.REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

const flushQueue = (error: unknown, newToken: string | null = null) => {
  failedQueue.forEach((p) => (error || !newToken ? p.reject(error) : p.resolve(newToken)));
  failedQueue = [];
};

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    const url = original.url ?? '';
    if (url.includes(API_ENDPOINTS.AUTH.REFRESH) || url.includes(API_ENDPOINTS.AUTH.VERIFY_OTP)) {
      return Promise.reject(error);
    }

    const { refreshToken, setTokens, clearSession } = useAuthStore.getState();
    if (!refreshToken) {
      clearSession();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => {
            if (original.headers) original.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(original));
          },
          reject,
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const res = await axios.post<ApiResponse<AuthTokens>>(
        `${APP_CONFIG.API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
        { refreshToken }
      );
      const nextTokens = res.data.data;
      setTokens(nextTokens);
      flushQueue(null, nextTokens.accessToken);
      if (original.headers) original.headers.Authorization = `Bearer ${nextTokens.accessToken}`;
      return apiClient(original);
    } catch (refreshError) {
      flushQueue(refreshError, null);
      clearSession();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
