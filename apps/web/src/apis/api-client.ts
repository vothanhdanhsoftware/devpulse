import axios, { type AxiosError } from 'axios';
import { HTTP_HEADERS } from '@devpulse/shared-constants';
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  AuthSessionResponse,
  LocalizedMessage,
} from '@devpulse/shared-types';
import { ENV } from '../configs/env';
import { STORAGE_KEYS } from '../configs/storage';
import { getCurrentLocale, resolveLocalizedMessage } from '../i18n/locale';
import type { RetryableRequestConfig } from './api-client.types';

const DEFAULT_FALLBACK_MESSAGE: LocalizedMessage = {
  vi: 'Đã có lỗi xảy ra, vui lòng thử lại',
  en: 'Something went wrong, please try again',
};

const AUTH_BYPASS_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
];

let onSessionExpiredCallback: (() => void) | null = null;
let activeRefreshPromise: Promise<string> | null = null;

export function registerSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpiredCallback = handler;
}

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  config.headers['Accept-Language'] = getCurrentLocale();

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
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url ?? '';

    const isAuthEndpoint = AUTH_BYPASS_PATHS.some((path) => requestUrl.includes(path));

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retried &&
      !isAuthEndpoint
    ) {
      originalRequest._retried = true;

      try {
        if (!activeRefreshPromise) {
          activeRefreshPromise = apiClient
            .post<ApiSuccessResponse<AuthSessionResponse>>('/auth/refresh')
            .then((res) => {
              const nextToken = res.data.data.accessToken;
              localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, nextToken);
              return nextToken;
            })
            .finally(() => {
              activeRefreshPromise = null;
            });
        }

        const freshToken = await activeRefreshPromise;
        originalRequest.headers.Authorization = `Bearer ${freshToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        onSessionExpiredCallback?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(
  error: unknown,
  fallback?: LocalizedMessage | string,
): string {
  const locale = getCurrentLocale();

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const payload = error.response?.data;
    const resolvedPayloadMsg = resolveLocalizedMessage(payload?.message, locale);

    if (payload?.errors) {
      const firstFieldErrors = Object.values(payload.errors)[0];
      if (firstFieldErrors && firstFieldErrors.length > 0) {
        return firstFieldErrors[0];
      }
    }

    if (resolvedPayloadMsg) {
      return resolvedPayloadMsg;
    }
  }

  return (
    resolveLocalizedMessage(fallback ?? DEFAULT_FALLBACK_MESSAGE, locale) ??
    DEFAULT_FALLBACK_MESSAGE[locale]
  );
}
