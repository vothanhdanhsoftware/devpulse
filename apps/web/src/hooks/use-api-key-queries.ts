import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateApiKeyInput } from '@devpulse/shared-validation';
import { createApiKeyApi, listApiKeysApi, revokeApiKeyApi } from '../apis';
import { QUERY_KEYS } from '../configs';

export function useApiKeysQuery(
  workspaceId: string | undefined,
  projectId?: string,
  environmentId?: string,
  search?: string,
) {
  return useQuery({
    queryKey: QUERY_KEYS.apiKeys(workspaceId ?? '', projectId, environmentId, search),
    queryFn: () => listApiKeysApi(projectId, environmentId, search),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateApiKeyMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateApiKeyInput) => createApiKeyApi(payload),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({
            predicate: (query) =>
              query.queryKey[0] === 'workspaces' &&
              query.queryKey[1] === workspaceId &&
              query.queryKey[2] === 'api-keys',
          }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.projects(workspaceId) }),
        ]);
      }
    },
  });
}

export function useRevokeApiKeyMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (apiKeyId: string) => revokeApiKeyApi(apiKeyId),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({
          predicate: (query) =>
            query.queryKey[0] === 'workspaces' &&
            query.queryKey[1] === workspaceId &&
            query.queryKey[2] === 'api-keys',
        });
      }
    },
  });
}
