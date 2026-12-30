import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateErrorGroupStatusInput } from '@devpulse/shared-validation';
import {
  getTelemetryOverviewApi,
  listErrorGroupsApi,
  updateErrorGroupStatusApi,
} from '../apis';
import { QUERY_KEYS } from '../configs';

export function useTelemetryOverviewQuery(
  workspaceId: string | undefined,
  projectId?: string,
) {
  return useQuery({
    queryKey: QUERY_KEYS.telemetryOverview(workspaceId ?? '', projectId),
    queryFn: () => getTelemetryOverviewApi(projectId ? { projectId } : undefined),
    enabled: Boolean(workspaceId),
    refetchInterval: 30_000,
  });
}

export function useErrorGroupsQuery(workspaceId: string | undefined, projectId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.telemetryErrors(workspaceId ?? '', projectId),
    queryFn: () => listErrorGroupsApi(projectId ? { projectId } : undefined),
    enabled: Boolean(workspaceId),
    refetchInterval: 30_000,
  });
}

export function useUpdateErrorGroupStatusMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      errorGroupId,
      payload,
    }: {
      errorGroupId: string;
      payload: UpdateErrorGroupStatusInput;
    }) => updateErrorGroupStatusApi(errorGroupId, payload),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.telemetryErrorsRoot(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.telemetryOverviewRoot(workspaceId),
          }),
        ]);
      }
    },
  });
}
