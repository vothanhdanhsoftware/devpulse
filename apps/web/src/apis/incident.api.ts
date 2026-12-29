import type {
  ApiSuccessResponse,
  IncidentItem,
  IncidentStatus,
} from '@devpulse/shared-types';
import { apiClient } from './api-client';

export interface ListIncidentsQueryParams {
  status?: IncidentStatus;
  projectId?: string;
  monitorId?: string;
  search?: string;
}

export async function listIncidentsApi(
  params?: ListIncidentsQueryParams,
): Promise<IncidentItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<IncidentItem[]>>('/incidents', {
    params,
  });
  return res.data.data;
}

export async function acknowledgeIncidentApi(incidentId: string): Promise<IncidentItem> {
  const res = await apiClient.patch<ApiSuccessResponse<IncidentItem>>(
    `/incidents/${incidentId}/acknowledge`,
  );
  return res.data.data;
}

export async function resolveIncidentApi(incidentId: string): Promise<IncidentItem> {
  const res = await apiClient.patch<ApiSuccessResponse<IncidentItem>>(
    `/incidents/${incidentId}/resolve`,
  );
  return res.data.data;
}
