import { useQuery } from '@tanstack/react-query';
import { getDashboardOverviewApi } from '../apis';
import { QUERY_KEYS } from '../configs';

export function useDashboardOverviewQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.dashboardOverview(workspaceId ?? ''),
    queryFn: getDashboardOverviewApi,
    enabled: Boolean(workspaceId),
    refetchInterval: 30_000,
  });
}
