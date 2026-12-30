import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Prisma } from '@prisma/client';
import { alertErrorTypes, projectErrorTypes } from '@common';
import type { AlertRuleItem, NotificationChannelItem } from '@devpulse/shared-types';
import { dispatchNotification } from '@devpulse/shared-utils';
import type {
  CreateAlertRuleInput,
  CreateNotificationChannelInput,
  UpdateAlertRuleInput,
} from '@devpulse/shared-validation';
import { AlertMapper } from './alert.mapper';
import { AlertRepository } from './alert.repository';

@Injectable()
export class AlertService {
  constructor(
    private readonly alertRepository: AlertRepository,
    private readonly configService: ConfigService,
  ) {}

  async listChannels(workspaceId: string): Promise<NotificationChannelItem[]> {
    const records = await this.alertRepository.listChannels(workspaceId);
    return AlertMapper.toChannelList(records);
  }

  async createChannel(
    workspaceId: string,
    input: CreateNotificationChannelInput,
  ): Promise<NotificationChannelItem> {
    let config: Prisma.InputJsonValue;

    if (input.type === 'TELEGRAM') {
      config = { botToken: input.botToken, chatId: input.chatId };
    } else if (input.type === 'EMAIL') {
      config = { recipients: input.recipients };
    } else {
      config = {
        url: input.url,
        ...(input.secret ? { secret: input.secret } : {}),
      };
    }

    const created = await this.alertRepository.createChannel({
      workspaceId,
      name: input.name,
      type: input.type,
      config,
    });
    return AlertMapper.toChannelItem(created);
  }

  async testChannel(workspaceId: string, channelId: string): Promise<{ sent: boolean }> {
    const channel = await this.alertRepository.findChannelInWorkspace(
      workspaceId,
      channelId,
    );
    if (!channel) {
      throw new NotFoundException(alertErrorTypes().CHANNEL_NOT_FOUND);
    }

    const webAppUrl = this.configService
      .get<string>('WEB_APP_URL', 'http://localhost:5173')
      .replace(/\/$/, '');

    const result = await dispatchNotification({
      type: channel.type,
      config: AlertMapper.extractConfigRecord(channel.config),
      title: 'DevPulse Test Notification',
      body: `Kênh "${channel.name}" đã kết nối thành công và sẵn sàng nhận cảnh báo sự cố.`,
      severity: 'info',
      fields: [
        { label: 'Channel', value: channel.name },
        { label: 'Type', value: channel.type },
        { label: 'Sent at', value: new Date().toLocaleString('vi-VN') },
      ],
      actionUrl: `${webAppUrl}/alert-rules`,
      actionLabel: 'Mở Alert Rules trên DevPulse',
      payload: { event: 'TEST', channelId: channel.id },
      resendApiKey: this.configService.get<string>('RESEND_API_KEY'),
      mailFrom: this.configService.get<string>('MAIL_FROM'),
    });

    if (!result.ok) {
      throw new BadRequestException(alertErrorTypes().CHANNEL_TEST_FAILED);
    }

    return { sent: true };
  }

  async deleteChannel(
    workspaceId: string,
    channelId: string,
  ): Promise<{ deletedId: string }> {
    const channel = await this.alertRepository.findChannelInWorkspace(
      workspaceId,
      channelId,
    );
    if (!channel) {
      throw new NotFoundException(alertErrorTypes().CHANNEL_NOT_FOUND);
    }

    await this.alertRepository.deleteChannel(channel.id);
    return { deletedId: channel.id };
  }

  async listRules(workspaceId: string): Promise<AlertRuleItem[]> {
    const records = await this.alertRepository.listRules(workspaceId);
    return AlertMapper.toAlertRuleList(records);
  }

  async createRule(
    workspaceId: string,
    input: CreateAlertRuleInput,
  ): Promise<AlertRuleItem> {
    const channel = await this.alertRepository.findChannelInWorkspace(
      workspaceId,
      input.channelId,
    );
    if (!channel) {
      throw new NotFoundException(alertErrorTypes().CHANNEL_NOT_FOUND);
    }

    const projectId = input.projectId ?? null;
    if (projectId) {
      const exists = await this.alertRepository.projectExistsInWorkspace(
        workspaceId,
        projectId,
      );
      if (!exists) {
        throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
      }
    }

    const created = await this.alertRepository.createRule({
      workspaceId,
      projectId,
      channelId: channel.id,
      name: input.name,
      notifyOnDown: input.notifyOnDown,
      notifyOnRecovered: input.notifyOnRecovered,
      cooldownMinutes: input.cooldownMinutes,
    });
    return AlertMapper.toAlertRuleItem(created);
  }

  async updateRule(
    workspaceId: string,
    ruleId: string,
    input: UpdateAlertRuleInput,
  ): Promise<AlertRuleItem> {
    const existing = await this.alertRepository.findRuleInWorkspace(workspaceId, ruleId);
    if (!existing) {
      throw new NotFoundException(alertErrorTypes().ALERT_RULE_NOT_FOUND);
    }

    if (input.channelId) {
      const channel = await this.alertRepository.findChannelInWorkspace(
        workspaceId,
        input.channelId,
      );
      if (!channel) {
        throw new NotFoundException(alertErrorTypes().CHANNEL_NOT_FOUND);
      }
    }

    if (input.projectId) {
      const exists = await this.alertRepository.projectExistsInWorkspace(
        workspaceId,
        input.projectId,
      );
      if (!exists) {
        throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
      }
    }

    const updated = await this.alertRepository.updateRule(existing.id, input);
    return AlertMapper.toAlertRuleItem(updated);
  }

  async toggleRule(
    workspaceId: string,
    ruleId: string,
    isActive: boolean,
  ): Promise<AlertRuleItem> {
    const existing = await this.alertRepository.findRuleInWorkspace(workspaceId, ruleId);
    if (!existing) {
      throw new NotFoundException(alertErrorTypes().ALERT_RULE_NOT_FOUND);
    }

    const updated = await this.alertRepository.updateRule(existing.id, { isActive });
    return AlertMapper.toAlertRuleItem(updated);
  }

  async deleteRule(workspaceId: string, ruleId: string): Promise<{ deletedId: string }> {
    const existing = await this.alertRepository.findRuleInWorkspace(workspaceId, ruleId);
    if (!existing) {
      throw new NotFoundException(alertErrorTypes().ALERT_RULE_NOT_FOUND);
    }

    await this.alertRepository.deleteRule(existing.id);
    return { deletedId: existing.id };
  }
}
