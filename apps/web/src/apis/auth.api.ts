import type {
  ApiSuccessResponse,
  AuthMeResponse,
  AuthSessionResponse,
  AuthUserSummary,
} from '@devpulse/shared-types';
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export async function registerApi(payload: RegisterInput): Promise<AuthSessionResponse> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionResponse>>(
    '/auth/register',
    payload,
  );
  return res.data.data;
}

export async function loginApi(payload: LoginInput): Promise<AuthSessionResponse> {
  const res = await apiClient.post<ApiSuccessResponse<AuthSessionResponse>>(
    '/auth/login',
    payload,
  );
  return res.data.data;
}

export async function refreshSessionApi(): Promise<AuthSessionResponse> {
  const res =
    await apiClient.post<ApiSuccessResponse<AuthSessionResponse>>('/auth/refresh');
  return res.data.data;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function getMeApi(): Promise<AuthMeResponse> {
  const res = await apiClient.get<ApiSuccessResponse<AuthMeResponse>>('/auth/me');
  return res.data.data;
}

export async function updateProfileApi(
  payload: UpdateProfileInput,
): Promise<AuthUserSummary> {
  const res = await apiClient.patch<ApiSuccessResponse<AuthUserSummary>>(
    '/auth/me',
    payload,
  );
  return res.data.data;
}

export async function changePasswordApi(payload: ChangePasswordInput): Promise<void> {
  await apiClient.patch('/auth/me/password', payload);
}

export async function forgotPasswordApi(payload: ForgotPasswordInput): Promise<void> {
  await apiClient.post('/auth/forgot-password', payload);
}

export async function resetPasswordApi(payload: ResetPasswordInput): Promise<void> {
  await apiClient.post('/auth/reset-password', payload);
}
