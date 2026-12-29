import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import { TelemetryWorkerModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(TelemetryWorkerModule);
  Logger.log(
    `DevPulse Telemetry Worker ready (queue: ${QUEUE_NAMES.TELEMETRY_INGEST})`,
    'TelemetryWorker',
  );

  const shutdown = async (signal: string) => {
    Logger.log(`Received ${signal}, shutting down gracefully...`, 'TelemetryWorker');
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
