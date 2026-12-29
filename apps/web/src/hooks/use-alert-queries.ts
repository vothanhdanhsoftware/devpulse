import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateAlertRuleInput,
  CreateNotificationChannelInput,
  ToggleAlertRuleInput,
  UpdateAlertRuleInput,
} from '@devpulse/shared-validation';
import {
  createAlertRuleApi,
  createNotificationChannelApi,
  deleteAlertRuleApi,
  deleteNotificationChannelApi,
  listAlertRulesApi,
  listNotificationChannelsApi,
  testNotificationChannelApi,
  toggleAlertRuleApi,
  updateAlertRuleApi,
} from '../apis';
import { QUERY_KEYS } from '../configs';

export function useNotificationChannelsQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.notificationChannels(workspaceId ?? ''),
    queryFn: listNotificationChannelsApi,
    enabled: Boolean(workspaceId),
  });
}

export function useCreateNotificationChannelMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateNotificationChannelInput) =>
      createNotificationChannelApi(payload),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({
          queryKey: QUERY_KEYS.notificationChannels(workspaceId),
        });
      }
    },
  });
}

export function useTestNotificationChannelMutation() {
  return useMutation({
    mutationFn: (channelId: string) => testNotificationChannelApi(channelId),
  });
}

export function useDeleteNotificationChannelMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (channelId: string) => deleteNotificationChannelApi(channelId),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.notificationChannels(workspaceId),
          }),
          qc.invalidateQueries({ queryKey: QUERY_KEYS.alertRules(workspaceId) }),
        ]);
      }
    },
  });
}

export function useAlertRulesQuery(workspaceId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.alertRules(workspaceId ?? ''),
    queryFn: listAlertRulesApi,
    enabled: Boolean(workspaceId),
  });
}

export function useCreateAlertRuleMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAlertRuleInput) => createAlertRuleApi(payload),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.alertRules(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.notificationChannels(workspaceId),
          }),
        ]);
      }
    },
  });
}

export function useUpdateAlertRuleMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ruleId,
      payload,
    }: {
      ruleId: string;
      payload: UpdateAlertRuleInput;
    }) => updateAlertRuleApi(ruleId, payload),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({ queryKey: QUERY_KEYS.alertRules(workspaceId) });
      }
    },
  });
}

export function useToggleAlertRuleMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ruleId,
      payload,
    }: {
      ruleId: string;
      payload: ToggleAlertRuleInput;
    }) => toggleAlertRuleApi(ruleId, payload),
    onSuccess: async () => {
      if (workspaceId) {
        await qc.invalidateQueries({ queryKey: QUERY_KEYS.alertRules(workspaceId) });
      }
    },
  });
}

export function useDeleteAlertRuleMutation(workspaceId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ruleId: string) => deleteAlertRuleApi(ruleId),
    onSuccess: async () => {
      if (workspaceId) {
        await Promise.all([
          qc.invalidateQueries({ queryKey: QUERY_KEYS.alertRules(workspaceId) }),
          qc.invalidateQueries({
            queryKey: QUERY_KEYS.notificationChannels(workspaceId),
          }),
        ]);
      }
    },
  });
}
