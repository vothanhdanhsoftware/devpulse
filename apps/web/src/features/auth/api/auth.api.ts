import type {
  ApiSuccessResponse,
  AuthMeResponse,
  AuthSessionResponse,
} from '@devpulse/shared-types';
import type { LoginInput, RegisterInput } from '@devpulse/shared-validation';
import { apiClient } from '../../../lib/api-client';

export async function registerApi(
  payload: RegisterInput,
): Promise<AuthSessionResponse> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionResponse>>(
    '/auth/register',
    payload,
  );
  return res.data.data;
}

export async function loginApi(
  payload: LoginInput,
): Promise<AuthSessionResponse> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionResponse>>(
    '/auth/login',
    payload,
  );
  return res.data.data;
}

export async function refreshSessionApi(): Promise<AuthSessionResponse> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionResponse>>(
    '/auth/refresh',
  );
  return res.data.data;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function getMeApi(): Promise<AuthMeResponse> {
  const res = await apiClient.get<ApiSuccessResponse<AuthMeResponse>>('/auth/me');
  return res.data.data;
}
