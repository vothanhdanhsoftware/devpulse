import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateMonitorInput,
  ToggleMonitorInput,
  UpdateMonitorInput,
} from '@devpulse/shared-validation';
import {
  createMonitorApi,
  deleteMonitorApi,
  getMonitorDetailApi,
  listMonitorsApi,
  toggleMonitorApi,
  updateMonitorApi,
} from '../apis';
import { QUERY_KEYS } from '../configs';

export function useMonitorsQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.monitors(workspaceId ?? ''),
    queryFn: () => listMonitorsApi(),
    enabled: Boolean(workspaceId),
  });
}

export function useMonitorDetailQuery(
  workspaceId: string | undefined,
  monitorId: string | undefined,
) {
  return useQuery({
    queryKey: QUERY_KEYS.monitorDetail(workspaceId ?? '', monitorId ?? ''),
    queryFn: () => getMonitorDetailApi(monitorId!),
    enabled: Boolean(workspaceId && monitorId),
  });
}

export function useCreateMonitorMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMonitorInput) => createMonitorApi(payload),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.monitors(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}

export function useUpdateMonitorMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      monitorId,
      payload,
    }: {
      monitorId: string;
      payload: UpdateMonitorInput;
    }) => updateMonitorApi(monitorId, payload),
    onSuccess: async (_, variables) => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.monitors(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.monitorDetail(workspaceId, variables.monitorId),
          }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}

export function useToggleMonitorMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      monitorId,
      payload,
    }: {
      monitorId: string;
      payload: ToggleMonitorInput;
    }) => toggleMonitorApi(monitorId, payload),
    onSuccess: async (_, variables) => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.monitors(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.monitorDetail(workspaceId, variables.monitorId),
          }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}

export function useDeleteMonitorMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (monitorId: string) => deleteMonitorApi(monitorId),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.monitors(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.incidents(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}
