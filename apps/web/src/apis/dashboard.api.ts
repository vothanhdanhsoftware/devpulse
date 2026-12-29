import type { ApiSuccessResponse, DashboardOverview } from '@devpulse/shared-types';
import { apiClient } from './api-client';

export async function getDashboardOverviewApi(): Promise<DashboardOverview> {
  const res =
    await apiClient.get<ApiSuccessResponse<DashboardOverview>>('/dashboard/overview');
  return res.data.data;
}
