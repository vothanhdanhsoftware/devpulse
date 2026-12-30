import { useQuery } from '@tanstack/react-query';
import type { HealthCheckResponse } from '@devpulse/shared-types';
import { getHealthApi } from '../apis';
import { QUERY_KEYS } from '../configs';

export function useHealth(): HealthCheckResponse | null {
  const { data } = useQuery({
    queryKey: QUERY_KEYS.health,
    queryFn: getHealthApi,
    staleTime: 60_000,
  });

  return data ?? null;
}
