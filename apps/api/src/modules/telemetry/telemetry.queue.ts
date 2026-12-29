import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import type { TelemetryIngestJobData } from '@devpulse/shared-types';

@Injectable()
export class TelemetryQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelemetryQueueService.name);
  private queue: Queue<TelemetryIngestJobData> | null = null;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit(): void {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.configService.get<string>('REDIS_PORT', '6379'));

    this.queue = new Queue<TelemetryIngestJobData>(QUEUE_NAMES.TELEMETRY_INGEST, {
      connection: { host, port, maxRetriesPerRequest: null },
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: 200,
      },
    });

    this.logger.log(
      `Telemetry ingest queue initialized (queue=${QUEUE_NAMES.TELEMETRY_INGEST})`,
    );
  }

  async onModuleDestroy(): Promise<void> {
    if (this.queue) {
      await this.queue.close();
      this.queue = null;
    }
  }

  async enqueueBatch(data: TelemetryIngestJobData): Promise<void> {
    if (!this.queue) {
      return;
    }
    await this.queue.add('ingest-batch', data);
  }
}
