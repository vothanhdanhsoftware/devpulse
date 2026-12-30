import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { acknowledgeIncidentApi, listIncidentsApi, resolveIncidentApi } from '../apis';
import { QUERY_KEYS } from '../configs';

export function useIncidentsQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.incidents(workspaceId ?? ''),
    queryFn: () => listIncidentsApi(),
    enabled: Boolean(workspaceId),
    refetchInterval: 30_000,
  });
}

export function useAcknowledgeIncidentMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (incidentId: string) => acknowledgeIncidentApi(incidentId),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.incidents(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}

export function useResolveIncidentMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (incidentId: string) => resolveIncidentApi(incidentId),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.incidents(workspaceId) }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboardOverview(workspaceId) }),
        ]);
      }
    },
  });
}
