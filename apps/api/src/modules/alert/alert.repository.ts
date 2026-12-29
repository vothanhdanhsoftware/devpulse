import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  AlertRuleRecord,
  CreateAlertRuleParams,
  CreateChannelParams,
  NotificationChannelRecord,
  UpdateAlertRuleParams,
} from './alert.types';

const CHANNEL_SELECT = {
  id: true,
  workspaceId: true,
  name: true,
  type: true,
  config: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      alertRules: true,
    },
  },
} as const;

const ALERT_RULE_SELECT = {
  id: true,
  workspaceId: true,
  projectId: true,
  channelId: true,
  name: true,
  notifyOnDown: true,
  notifyOnRecovered: true,
  cooldownMinutes: true,
  isActive: true,
  lastTriggeredAt: true,
  createdAt: true,
  updatedAt: true,
  project: {
    select: {
      name: true,
    },
  },
  channel: {
    select: {
      name: true,
      type: true,
    },
  },
} as const;

@Injectable()
export class AlertRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listChannels(workspaceId: string): Promise<NotificationChannelRecord[]> {
    return this.prisma.notificationChannel.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      select: CHANNEL_SELECT,
    });
  }

  async findChannelInWorkspace(
    workspaceId: string,
    channelId: string,
  ): Promise<NotificationChannelRecord | null> {
    return this.prisma.notificationChannel.findFirst({
      where: { id: channelId, workspaceId },
      select: CHANNEL_SELECT,
    });
  }

  async createChannel(params: CreateChannelParams): Promise<NotificationChannelRecord> {
    return this.prisma.notificationChannel.create({
      data: {
        workspaceId: params.workspaceId,
        name: params.name,
        type: params.type,
        config: params.config,
      },
      select: CHANNEL_SELECT,
    });
  }

  async deleteChannel(channelId: string): Promise<void> {
    await this.prisma.notificationChannel.delete({
      where: { id: channelId },
    });
  }

  async projectExistsInWorkspace(
    workspaceId: string,
    projectId: string,
  ): Promise<boolean> {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      select: { id: true },
    });
    return Boolean(project);
  }

  async listRules(workspaceId: string): Promise<AlertRuleRecord[]> {
    return this.prisma.alertRule.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      select: ALERT_RULE_SELECT,
    });
  }

  async findRuleInWorkspace(
    workspaceId: string,
    ruleId: string,
  ): Promise<AlertRuleRecord | null> {
    return this.prisma.alertRule.findFirst({
      where: { id: ruleId, workspaceId },
      select: ALERT_RULE_SELECT,
    });
  }

  async createRule(params: CreateAlertRuleParams): Promise<AlertRuleRecord> {
    return this.prisma.alertRule.create({
      data: {
        workspaceId: params.workspaceId,
        projectId: params.projectId,
        channelId: params.channelId,
        name: params.name,
        notifyOnDown: params.notifyOnDown,
        notifyOnRecovered: params.notifyOnRecovered,
        cooldownMinutes: params.cooldownMinutes,
      },
      select: ALERT_RULE_SELECT,
    });
  }

  async updateRule(
    ruleId: string,
    params: UpdateAlertRuleParams,
  ): Promise<AlertRuleRecord> {
    return this.prisma.alertRule.update({
      where: { id: ruleId },
      data: {
        ...(params.name !== undefined ? { name: params.name } : {}),
        ...(params.projectId !== undefined ? { projectId: params.projectId } : {}),
        ...(params.channelId !== undefined ? { channelId: params.channelId } : {}),
        ...(params.notifyOnDown !== undefined
          ? { notifyOnDown: params.notifyOnDown }
          : {}),
        ...(params.notifyOnRecovered !== undefined
          ? { notifyOnRecovered: params.notifyOnRecovered }
          : {}),
        ...(params.cooldownMinutes !== undefined
          ? { cooldownMinutes: params.cooldownMinutes }
          : {}),
        ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      },
      select: ALERT_RULE_SELECT,
    });
  }

  async deleteRule(ruleId: string): Promise<void> {
    await this.prisma.alertRule.delete({
      where: { id: ruleId },
    });
  }
}
