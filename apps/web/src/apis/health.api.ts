import type { HealthCheckResponse } from '@devpulse/shared-types';
import { apiClient } from './api-client';

export async function getHealthApi(): Promise<HealthCheckResponse> {
  const res = await apiClient.get<HealthCheckResponse>('/health');
  return res.data;
}
