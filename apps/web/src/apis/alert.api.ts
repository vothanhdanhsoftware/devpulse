import type {
  AlertRuleItem,
  ApiSuccessResponse,
  NotificationChannelItem,
} from '@devpulse/shared-types';
import type {
  CreateAlertRuleInput,
  CreateNotificationChannelInput,
  ToggleAlertRuleInput,
  UpdateAlertRuleInput,
} from '@devpulse/shared-validation';
import { apiClient } from './api-client';

export async function listNotificationChannelsApi(): Promise<NotificationChannelItem[]> {
  const res =
    await apiClient.get<ApiSuccessResponse<NotificationChannelItem[]>>(
      '/alerts/channels',
    );
  return res.data.data;
}

export async function createNotificationChannelApi(
  payload: CreateNotificationChannelInput,
): Promise<NotificationChannelItem> {
  const res = await apiClient.post<ApiSuccessResponse<NotificationChannelItem>>(
    '/alerts/channels',
    payload,
  );
  return res.data.data;
}

export async function testNotificationChannelApi(
  channelId: string,
): Promise<{ sent: boolean }> {
  const res = await apiClient.post<ApiSuccessResponse<{ sent: boolean }>>(
    `/alerts/channels/${channelId}/test`,
  );
  return res.data.data;
}

export async function deleteNotificationChannelApi(channelId: string): Promise<void> {
  await apiClient.delete(`/alerts/channels/${channelId}`);
}

export async function listAlertRulesApi(): Promise<AlertRuleItem[]> {
  const res = await apiClient.get<ApiSuccessResponse<AlertRuleItem[]>>('/alerts/rules');
  return res.data.data;
}

export async function createAlertRuleApi(
  payload: CreateAlertRuleInput,
): Promise<AlertRuleItem> {
  const res = await apiClient.post<ApiSuccessResponse<AlertRuleItem>>(
    '/alerts/rules',
    payload,
  );
  return res.data.data;
}

export async function updateAlertRuleApi(
  ruleId: string,
  payload: UpdateAlertRuleInput,
): Promise<AlertRuleItem> {
  const res = await apiClient.patch<ApiSuccessResponse<AlertRuleItem>>(
    `/alerts/rules/${ruleId}`,
    payload,
  );
  return res.data.data;
}

export async function toggleAlertRuleApi(
  ruleId: string,
  payload: ToggleAlertRuleInput,
): Promise<AlertRuleItem> {
  const res = await apiClient.patch<ApiSuccessResponse<AlertRuleItem>>(
    `/alerts/rules/${ruleId}/toggle`,
    payload,
  );
  return res.data.data;
}

export async function deleteAlertRuleApi(ruleId: string): Promise<void> {
  await apiClient.delete(`/alerts/rules/${ruleId}`);
}
