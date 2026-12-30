import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import { MonitorWorkerRepository } from './monitor-worker.repository';
import type { UptimeCheckJobData } from './monitor-worker.types';

const DEFAULT_TICK_INTERVAL_MS = 10_000;

@Injectable()
export class UptimeSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(UptimeSchedulerService.name);
  private queue: Queue<UptimeCheckJobData> | null = null;
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private isTicking = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly monitorRepository: MonitorWorkerRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.configService.get<string>('REDIS_PORT', '6379'));
    const tickMs = Number(
      this.configService.get<string>(
        'MONITOR_SCHEDULER_TICK_MS',
        String(DEFAULT_TICK_INTERVAL_MS),
      ),
    );

    this.queue = new Queue<UptimeCheckJobData>(QUEUE_NAMES.UPTIME_CHECKS, {
      connection: { host, port, maxRetriesPerRequest: null },
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: 100,
      },
    });

    this.logger.log(
      `Scheduler started (redis=${host}:${port}, tick=${tickMs}ms, queue=${QUEUE_NAMES.UPTIME_CHECKS})`,
    );

    void this.tick();
    this.tickTimer = setInterval(() => {
      void this.tick();
    }, tickMs);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    if (this.queue) {
      await this.queue.close();
      this.queue = null;
    }
  }

  private async tick(): Promise<void> {
    if (this.isTicking || !this.queue) {
      return;
    }

    this.isTicking = true;
    try {
      const now = new Date();
      const dueMonitors = await this.monitorRepository.findDueMonitors(now);

      for (const monitor of dueMonitors) {
        const jobId = `uptime-${monitor.id}`;
        await this.queue.add(
          'check',
          {
            monitorId: monitor.id,
            enqueuedAt: now.toISOString(),
          },
          { jobId },
        );
      }

      if (dueMonitors.length > 0) {
        this.logger.debug(`Enqueued ${dueMonitors.length} due monitor check(s)`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Scheduler tick failed: ${message}`);
    } finally {
      this.isTicking = false;
    }
  }
}
