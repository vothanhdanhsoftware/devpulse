import type { HttpMethod } from './monitor.types';

export type NotificationChannelType = 'TELEGRAM' | 'EMAIL' | 'WEBHOOK';

export type AlertEventType = 'INCIDENT_OPENED' | 'INCIDENT_RESOLVED';

export type NotificationSeverity = 'error' | 'success' | 'info';

export interface NotificationField {
  label: string;
  value: string;
}

export interface NotificationChannelItem {
  id: string;
  workspaceId: string;
  name: string;
  type: NotificationChannelType;
  targetSummary: string;
  isActive: boolean;
  ruleCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AlertRuleItem {
  id: string;
  workspaceId: string;
  projectId: string | null;
  projectName: string | null;
  channelId: string;
  channelName: string;
  channelType: NotificationChannelType;
  name: string;
  notifyOnDown: boolean;
  notifyOnRecovered: boolean;
  cooldownMinutes: number;
  isActive: boolean;
  lastTriggeredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationJobData {
  workspaceId: string;
  projectId: string;
  projectName: string;
  environmentName: string;
  monitorId: string;
  monitorName: string;
  monitorUrl: string;
  method: HttpMethod;
  statusCode: number | null;
  expectedStatus: number;
  consecutiveFailures: number;
  failureThreshold: number;
  event: AlertEventType;
  cause: string | null;
  responseTimeMs: number;
  occurredAt: string;
}

export interface DispatchNotificationParams {
  type: NotificationChannelType;
  config: Record<string, unknown>;
  title: string;
  body: string;
  severity?: NotificationSeverity;
  fields?: NotificationField[];
  actionUrl?: string;
  actionLabel?: string;
  payload?: Record<string, unknown>;
  resendApiKey?: string;
  mailFrom?: string;
  timeoutMs?: number;
}

export interface DispatchNotificationResult {
  ok: boolean;
  error?: string;
}
