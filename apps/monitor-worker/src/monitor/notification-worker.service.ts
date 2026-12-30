import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker, type Job } from 'bullmq';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import type { NotificationJobData } from '@devpulse/shared-types';
import { dispatchNotification } from '@devpulse/shared-utils';
import { MonitorWorkerRepository } from './monitor-worker.repository';

@Injectable()
export class NotificationWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationWorkerService.name);
  private queue: Queue<NotificationJobData> | null = null;
  private worker: Worker<NotificationJobData> | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly monitorRepository: MonitorWorkerRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.configService.get<string>('REDIS_PORT', '6379'));
    const connection = { host, port, maxRetriesPerRequest: null };

    this.queue = new Queue<NotificationJobData>(QUEUE_NAMES.NOTIFICATIONS, {
      connection,
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: 100,
      },
    });

    this.worker = new Worker<NotificationJobData>(
      QUEUE_NAMES.NOTIFICATIONS,
      async (job) => this.processNotification(job),
      { connection, concurrency: 5 },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(
        `Notification job ${job?.id ?? 'unknown'} failed: ${err.message}`,
      );
    });

    this.worker.on('error', (err) => {
      this.logger.error(`Notification worker error: ${err.message}`);
    });

    this.logger.log(`Notification worker listening (queue=${QUEUE_NAMES.NOTIFICATIONS})`);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.worker) {
      await this.worker.close();
      this.worker = null;
    }
    if (this.queue) {
      await this.queue.close();
      this.queue = null;
    }
  }

  async enqueue(data: NotificationJobData): Promise<void> {
    if (!this.queue) return;
    try {
      await this.queue.add(data.event.toLowerCase(), data);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to enqueue notification: ${message}`);
    }
  }

  private async processNotification(job: Job<NotificationJobData>): Promise<void> {
    const data = job.data;
    const rules = await this.monitorRepository.findMatchingAlertRules(
      data.workspaceId,
      data.projectId,
      data.event,
    );

    if (rules.length === 0) {
      return;
    }

    const now = new Date();
    const isDown = data.event === 'INCIDENT_OPENED';
    const title = isDown
      ? `[DOWN] ${data.monitorName}`
      : `[RECOVERED] ${data.monitorName}`;
    const body = isDown
      ? `Dịch vụ "${data.monitorName}" không phản hồi đúng kỳ vọng sau ${data.consecutiveFailures}/${data.failureThreshold} lượt kiểm tra liên tiếp.`
      : `Dịch vụ "${data.monitorName}" đã hoạt động trở lại bình thường.`;

    const statusDisplay =
      data.statusCode !== null
        ? `HTTP ${data.statusCode} (expected ${data.expectedStatus})`
        : `No response / Timeout (expected ${data.expectedStatus})`;

    const fields = [
      {
        label: 'Project',
        value: `${data.projectName} (${data.environmentName})`,
      },
      {
        label: 'Endpoint',
        value: `${data.method} ${data.monitorUrl}`,
      },
      {
        label: 'HTTP Status',
        value: statusDisplay,
      },
      {
        label: 'Latency',
        value: `${data.responseTimeMs} ms`,
      },
      ...(isDown
        ? [
            {
              label: 'Failures',
              value: `${data.consecutiveFailures} / ${data.failureThreshold}`,
            },
            {
              label: 'Cause',
              value: data.cause ?? 'Health check failed',
            },
          ]
        : []),
      {
        label: 'Time',
        value: new Date(data.occurredAt).toLocaleString('vi-VN'),
      },
    ];

    const webAppUrl = this.configService
      .get<string>('WEB_APP_URL', 'http://localhost:5173')
      .replace(/\/$/, '');
    const resendApiKey = this.configService.get<string>('RESEND_API_KEY');
    const mailFrom = this.configService.get<string>('MAIL_FROM');

    for (const rule of rules) {
      if (
        rule.lastTriggeredAt &&
        rule.cooldownMinutes > 0 &&
        now.getTime() - rule.lastTriggeredAt.getTime() < rule.cooldownMinutes * 60_000
      ) {
        continue;
      }

      const config =
        rule.channel.config &&
        typeof rule.channel.config === 'object' &&
        !Array.isArray(rule.channel.config)
          ? (rule.channel.config as Record<string, unknown>)
          : {};

      const result = await dispatchNotification({
        type: rule.channel.type,
        config,
        title,
        body,
        severity: isDown ? 'error' : 'success',
        fields,
        actionUrl: `${webAppUrl}/incidents`,
        actionLabel: 'Xem chi tiết sự cố trên DevPulse',
        payload: { ...data },
        resendApiKey,
        mailFrom,
      });

      if (result.ok) {
        await this.monitorRepository.markAlertRuleTriggered(rule.id, now);
        this.logger.log(
          `Alert sent via ${rule.channel.type} (${rule.channel.name}) for ${data.monitorName}`,
        );
      } else {
        this.logger.warn(
          `Failed sending ${rule.channel.type} alert (${rule.channel.name}): ${result.error ?? 'unknown error'}`,
        );
      }
    }
  }
}
