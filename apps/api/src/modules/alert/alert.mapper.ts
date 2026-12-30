import type { Prisma } from '@prisma/client';
import type {
  AlertRuleItem,
  NotificationChannelItem,
  NotificationChannelType,
} from '@devpulse/shared-types';
import type { AlertRuleRecord, NotificationChannelRecord } from './alert.types';

export class AlertMapper {
  static extractConfigRecord(raw: Prisma.JsonValue): Record<string, unknown> {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return {};
    }
    return raw as Record<string, unknown>;
  }

  private static summarizeTarget(
    type: NotificationChannelType,
    raw: Prisma.JsonValue,
  ): string {
    const config = AlertMapper.extractConfigRecord(raw);

    if (type === 'TELEGRAM') {
      const chatId = typeof config.chatId === 'string' ? config.chatId : '—';
      return `Chat ID: ${chatId}`;
    }

    if (type === 'EMAIL') {
      const recipients = Array.isArray(config.recipients)
        ? config.recipients.filter((v): v is string => typeof v === 'string')
        : [];
      if (recipients.length === 0) return '—';
      if (recipients.length === 1) return recipients[0];
      return `${recipients[0]} (+${recipients.length - 1})`;
    }

    const url = typeof config.url === 'string' ? config.url : '—';
    return url;
  }

  static toChannelItem(record: NotificationChannelRecord): NotificationChannelItem {
    return {
      id: record.id,
      workspaceId: record.workspaceId,
      name: record.name,
      type: record.type,
      targetSummary: AlertMapper.summarizeTarget(record.type, record.config),
      isActive: record.isActive,
      ruleCount: record._count.alertRules,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  static toChannelList(records: NotificationChannelRecord[]): NotificationChannelItem[] {
    return records.map((item) => AlertMapper.toChannelItem(item));
  }

  static toAlertRuleItem(record: AlertRuleRecord): AlertRuleItem {
    return {
      id: record.id,
      workspaceId: record.workspaceId,
      projectId: record.projectId,
      projectName: record.project?.name ?? null,
      channelId: record.channelId,
      channelName: record.channel.name,
      channelType: record.channel.type,
      name: record.name,
      notifyOnDown: record.notifyOnDown,
      notifyOnRecovered: record.notifyOnRecovered,
      cooldownMinutes: record.cooldownMinutes,
      isActive: record.isActive,
      lastTriggeredAt: record.lastTriggeredAt
        ? record.lastTriggeredAt.toISOString()
        : null,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  static toAlertRuleList(records: AlertRuleRecord[]): AlertRuleItem[] {
    return records.map((item) => AlertMapper.toAlertRuleItem(item));
  }
}
