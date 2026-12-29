import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker, type Job } from 'bullmq';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import type {
  NotificationChannelType,
  NotificationJobData,
} from '@devpulse/shared-types';
import { MonitorWorkerRepository } from './monitor-worker.repository';

const SEND_TIMEOUT_MS = 8000;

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
    const body = [
      `Project: ${data.projectName} (${data.environmentName})`,
      `URL: ${data.monitorUrl}`,
      isDown
        ? `Cause: ${data.cause ?? 'Health check failed'}`
        : `Latency: ${data.responseTimeMs}ms`,
    ].join('\n');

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

      const sent = await this.sendToChannel(rule.channel.type, config, title, body, data);

      if (sent) {
        await this.monitorRepository.markAlertRuleTriggered(rule.id, now);
        this.logger.log(
          `Alert sent via ${rule.channel.type} (${rule.channel.name}) for ${data.monitorName}`,
        );
      }
    }
  }

  private async sendToChannel(
    type: NotificationChannelType,
    config: Record<string, unknown>,
    title: string,
    body: string,
    data: NotificationJobData,
  ): Promise<boolean> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

    try {
      if (type === 'TELEGRAM') {
        const botToken = typeof config.botToken === 'string' ? config.botToken : '';
        const chatId = typeof config.chatId === 'string' ? config.chatId : '';
        if (!botToken || !chatId) return false;

        const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: `*${title}*\n${body}`,
            parse_mode: 'Markdown',
          }),
          signal: controller.signal,
        });
        return res.ok;
      }

      if (type === 'WEBHOOK') {
        const url = typeof config.url === 'string' ? config.url : '';
        const secret = typeof config.secret === 'string' ? config.secret : undefined;
        if (!url) return false;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'User-Agent': 'DevPulse-Alerts/1.0',
        };
        if (secret) {
          headers['X-DevPulse-Secret'] = secret;
        }

        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify({ title, body, ...data }),
          signal: controller.signal,
        });
        return res.ok;
      }

      // EMAIL via Resend API
      const apiKey = this.configService.get<string>('RESEND_API_KEY', '').trim();
      const from =
        this.configService.get<string>('MAIL_FROM', '').trim() ||
        'DevPulse Alerts <onboarding@resend.dev>';
      const recipients = Array.isArray(config.recipients)
        ? config.recipients.filter((v): v is string => typeof v === 'string')
        : [];

      if (!apiKey || recipients.length === 0) {
        this.logger.warn(
          'Skipping EMAIL alert: RESEND_API_KEY or recipients not configured',
        );
        return false;
      }

      const htmlBody = body
        .split('\n')
        .map((line) => `<p style="margin:0 0 8px">${line}</p>`)
        .join('');

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: recipients,
          subject: title,
          text: body,
          html: `<div style="font-family:sans-serif;color:#0f172a;line-height:1.5"><h2 style="margin:0 0 12px">${title}</h2>${htmlBody}</div>`,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        this.logger.warn(`Resend API HTTP ${res.status}: ${errBody.slice(0, 200)}`);
        return false;
      }

      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Failed sending ${type} alert: ${message}`);
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }
}
