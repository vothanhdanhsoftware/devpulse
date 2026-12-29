import type {
  ApiKeyItem,
  ApiSuccessResponse,
  CreatedApiKeyResponse,
} from '@devpulse/shared-types';
import type { CreateApiKeyInput } from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export async function listApiKeysApi(
  projectId?: string,
  environmentId?: string,
  search?: string,
): Promise<ApiKeyItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<ApiKeyItem[]>>('/api-keys', {
    params: {
      ...(projectId ? { projectId } : {}),
      ...(environmentId ? { environmentId } : {}),
      ...(search ? { search } : {}),
    },
  });
  return res.data.data;
}

export async function createApiKeyApi(
  payload: CreateApiKeyInput,
): Promise<CreatedApiKeyResponse> {
  const res = await apiClient.post<ApiSuccessResponse<CreatedApiKeyResponse>>(
    '/api-keys',
    payload,
  );
  return res.data.data;
}

export async function revokeApiKeyApi(apiKeyId: string): Promise<ApiKeyItem> {
  const res = await apiClient.post<ApiSuccessResponse<ApiKeyItem>>(
    `/api-keys/${apiKeyId}/revoke`,
  );
  return res.data.data;
}
