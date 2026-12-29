import type {
  ApiSuccessResponse,
  MonitorCheckItem,
  MonitorDetail,
  MonitorItem,
  MonitorStatus,
} from '@devpulse/shared-types';
import type {
  CreateMonitorInput,
  ToggleMonitorInput,
  UpdateMonitorInput,
} from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export interface ListMonitorsQueryParams {
  projectId?: string;
  environmentId?: string;
  status?: MonitorStatus;
  search?: string;
}

export async function listMonitorsApi(
  params?: ListMonitorsQueryParams,
): Promise<MonitorItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<MonitorItem[]>>('/monitors', {
    params,
  });
  return res.data.data;
}

export async function getMonitorDetailApi(monitorId: string): Promise<MonitorDetail> {
  const res = await apiClient.get<ApiSuccessResponse<MonitorDetail>>(
    `/monitors/${monitorId}`,
  );
  return res.data.data;
}

export async function createMonitorApi(
  payload: CreateMonitorInput,
): Promise<MonitorItem> {
  const res = await apiClient.post<ApiSuccessResponse<MonitorItem>>('/monitors', payload);
  return res.data.data;
}

export async function updateMonitorApi(
  monitorId: string,
  payload: UpdateMonitorInput,
): Promise<MonitorItem> {
  const res = await apiClient.patch<ApiSuccessResponse<MonitorItem>>(
    `/monitors/${monitorId}`,
    payload,
  );
  return res.data.data;
}

export async function toggleMonitorApi(
  monitorId: string,
  payload: ToggleMonitorInput,
): Promise<MonitorItem> {
  const res = await apiClient.patch<ApiSuccessResponse<MonitorItem>>(
    `/monitors/${monitorId}/toggle`,
    payload,
  );
  return res.data.data;
}

export async function deleteMonitorApi(monitorId: string): Promise<void> {
  await apiClient.delete(`/monitors/${monitorId}`);
}

export async function listMonitorChecksApi(
  monitorId: string,
  limit?: number,
): Promise<MonitorCheckItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<MonitorCheckItem[]>>(
    `/monitors/${monitorId}/checks`,
    { params: limit ? { limit } : undefined },
  );
  return res.data.data;
}
