import type { Prisma } from '@prisma/client';
import type { NotificationChannelType } from '@devpulse/shared-types';

export interface NotificationChannelRecord {
  id: string;
  workspaceId: string;
  name: string;
  type: NotificationChannelType;
  config: Prisma.JsonValue;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    alertRules: number;
  };
}

export interface AlertRuleRecord {
  id: string;
  workspaceId: string;
  projectId: string | null;
  channelId: string;
  name: string;
  notifyOnDown: boolean;
  notifyOnRecovered: boolean;
  cooldownMinutes: number;
  isActive: boolean;
  lastTriggeredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  project: {
    name: string;
  } | null;
  channel: {
    name: string;
    type: NotificationChannelType;
  };
}

export interface CreateChannelParams {
  workspaceId: string;
  name: string;
  type: NotificationChannelType;
  config: Prisma.InputJsonValue;
}

export interface CreateAlertRuleParams {
  workspaceId: string;
  projectId: string | null;
  channelId: string;
  name: string;
  notifyOnDown: boolean;
  notifyOnRecovered: boolean;
  cooldownMinutes: number;
}

export interface UpdateAlertRuleParams {
  name?: string;
  projectId?: string | null;
  channelId?: string;
  notifyOnDown?: boolean;
  notifyOnRecovered?: boolean;
  cooldownMinutes?: number;
  isActive?: boolean;
}
