import type {
  ApiSuccessResponse,
  ErrorGroupItem,
  ListErrorGroupsQueryParams,
  TelemetryOverview,
  TelemetryQueryParams,
} from '@devpulse/shared-types';
import type { UpdateErrorGroupStatusInput } from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export async function getTelemetryOverviewApi(
  params?: TelemetryQueryParams,
): Promise<TelemetryOverview> {
  const res = await apiClient.get<ApiSuccessResponse<TelemetryOverview>>(
    '/telemetry/overview',
    { params },
  );
  return res.data.data;
}

export async function listErrorGroupsApi(
  params?: ListErrorGroupsQueryParams,
): Promise<ErrorGroupItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<ErrorGroupItem[]>>(
    '/telemetry/errors',
    { params },
  );
  return res.data.data;
}

export async function updateErrorGroupStatusApi(
  errorGroupId: string,
  payload: UpdateErrorGroupStatusInput,
): Promise<ErrorGroupItem> {
  const res = await apiClient.patch<ApiSuccessResponse<ErrorGroupItem>>(
    `/telemetry/errors/${errorGroupId}/status`,
    payload,
  );
  return res.data.data;
}
