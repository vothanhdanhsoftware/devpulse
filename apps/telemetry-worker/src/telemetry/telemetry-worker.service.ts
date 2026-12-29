import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker, type Job } from 'bullmq';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import type { TelemetryIngestJobData } from '@devpulse/shared-types';
import { TelemetryWorkerRepository } from './telemetry-worker.repository';

const DEFAULT_CONCURRENCY = 10;

@Injectable()
export class TelemetryWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelemetryWorkerService.name);
  private worker: Worker<TelemetryIngestJobData> | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly telemetryRepository: TelemetryWorkerRepository,
  ) {}

  onModuleInit(): void {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.configService.get<string>('REDIS_PORT', '6379'));
    const concurrency = Number(
      this.configService.get<string>(
        'TELEMETRY_WORKER_CONCURRENCY',
        String(DEFAULT_CONCURRENCY),
      ),
    );

    this.worker = new Worker<TelemetryIngestJobData>(
      QUEUE_NAMES.TELEMETRY_INGEST,
      async (job) => this.processJob(job),
      {
        connection: { host, port, maxRetriesPerRequest: null },
        concurrency,
      },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Telemetry job ${job?.id ?? 'unknown'} failed: ${err.message}`);
    });

    this.worker.on('error', (err) => {
      this.logger.error(`Telemetry worker error: ${err.message}`);
    });

    this.logger.log(
      `Telemetry worker listening (queue=${QUEUE_NAMES.TELEMETRY_INGEST}, concurrency=${concurrency})`,
    );
  }

  async onModuleDestroy(): Promise<void> {
    if (this.worker) {
      await this.worker.close();
      this.worker = null;
    }
  }

  private async processJob(job: Job<TelemetryIngestJobData>): Promise<void> {
    const { projectId, environmentId, metrics, errors } = job.data;

    const [insertedMetrics, processedErrors] = await Promise.all([
      this.telemetryRepository.insertHttpMetrics(projectId, environmentId, metrics),
      this.telemetryRepository.upsertErrorGroups(projectId, environmentId, errors),
    ]);

    this.logger.debug(
      `Processed telemetry batch (project=${projectId}, metrics=${insertedMetrics}, errors=${processedErrors})`,
    );
  }
}
