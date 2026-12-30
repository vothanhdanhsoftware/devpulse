import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker, type Job } from 'bullmq';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import { executeHttpProbe } from './http-probe.utils';
import { MonitorWorkerRepository } from './monitor-worker.repository';
import { NotificationWorkerService } from './notification-worker.service';
import type { UptimeCheckJobData } from './monitor-worker.types';

const DEFAULT_CONCURRENCY = 10;

@Injectable()
export class UptimeWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(UptimeWorkerService.name);
  private worker: Worker<UptimeCheckJobData> | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly monitorRepository: MonitorWorkerRepository,
    private readonly notificationWorkerService: NotificationWorkerService,
  ) {}

  async onModuleInit(): Promise<void> {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.configService.get<string>('REDIS_PORT', '6379'));
    const concurrency = Number(
      this.configService.get<string>(
        'MONITOR_WORKER_CONCURRENCY',
        String(DEFAULT_CONCURRENCY),
      ),
    );

    this.worker = new Worker<UptimeCheckJobData>(
      QUEUE_NAMES.UPTIME_CHECKS,
      async (job) => this.processJob(job),
      {
        connection: { host, port, maxRetriesPerRequest: null },
        concurrency,
      },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Job ${job?.id ?? 'unknown'} failed: ${err.message}`);
    });

    this.worker.on('error', (err) => {
      this.logger.error(`Worker error: ${err.message}`);
    });

    this.logger.log(
      `Uptime worker listening (queue=${QUEUE_NAMES.UPTIME_CHECKS}, concurrency=${concurrency})`,
    );
  }

  async onModuleDestroy(): Promise<void> {
    if (this.worker) {
      await this.worker.close();
      this.worker = null;
    }
  }

  private async processJob(job: Job<UptimeCheckJobData>): Promise<void> {
    const monitor = await this.monitorRepository.findMonitorForProbe(job.data.monitorId);

    if (!monitor || !monitor.isActive) {
      return;
    }

    const probe = await executeHttpProbe({
      url: monitor.url,
      method: monitor.method,
      headers: monitor.headers,
      body: monitor.body,
      timeoutMs: monitor.timeoutMs,
      expectedStatus: monitor.expectedStatus,
    });

    const outcome = await this.monitorRepository.recordCheckAndUpdateIncident({
      monitor,
      probe,
    });

    if (outcome.incidentOpened) {
      this.logger.warn(
        `[INCIDENT OPENED] ${monitor.name} (${monitor.url}) -> DOWN (${probe.errorMessage ?? 'failed'})`,
      );
      await this.notificationWorkerService.enqueue({
        workspaceId: monitor.project.workspaceId,
        projectId: monitor.projectId,
        projectName: monitor.project.name,
        environmentName: monitor.environment.name,
        monitorId: monitor.id,
        monitorName: monitor.name,
        monitorUrl: monitor.url,
        method: monitor.method,
        statusCode: probe.statusCode,
        expectedStatus: monitor.expectedStatus,
        consecutiveFailures: outcome.consecutiveFailures,
        failureThreshold: monitor.failureThreshold,
        event: 'INCIDENT_OPENED',
        cause: probe.errorMessage,
        responseTimeMs: probe.responseTimeMs,
        occurredAt: probe.checkedAt.toISOString(),
      });
    } else if (outcome.incidentResolved) {
      this.logger.log(
        `[INCIDENT RESOLVED] ${monitor.name} (${monitor.url}) -> UP (${probe.responseTimeMs}ms)`,
      );
      await this.notificationWorkerService.enqueue({
        workspaceId: monitor.project.workspaceId,
        projectId: monitor.projectId,
        projectName: monitor.project.name,
        environmentName: monitor.environment.name,
        monitorId: monitor.id,
        monitorName: monitor.name,
        monitorUrl: monitor.url,
        method: monitor.method,
        statusCode: probe.statusCode,
        expectedStatus: monitor.expectedStatus,
        consecutiveFailures: 0,
        failureThreshold: monitor.failureThreshold,
        event: 'INCIDENT_RESOLVED',
        cause: null,
        responseTimeMs: probe.responseTimeMs,
        occurredAt: probe.checkedAt.toISOString(),
      });
    } else if (outcome.previousStatus !== outcome.nextStatus) {
      this.logger.log(
        `[STATUS] ${monitor.name}: ${outcome.previousStatus} -> ${outcome.nextStatus} (${probe.responseTimeMs}ms)`,
      );
    }
  }
}
