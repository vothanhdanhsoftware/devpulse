import type {
  ApiSuccessResponse,
  IncidentItem,
  ListIncidentsQueryParams,
} from '@devpulse/shared-types';
import { apiClient } from './api-client';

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
