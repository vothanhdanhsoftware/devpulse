import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { QUEUE_NAMES } from '@devpulse/shared-constants';
import { MonitorWorkerModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(MonitorWorkerModule);
  Logger.log(
    `DevPulse Monitor Worker ready (queue: ${QUEUE_NAMES.UPTIME_CHECKS})`,
    'MonitorWorker',
  );

  const shutdown = async (signal: string) => {
    Logger.log(`Received ${signal}, shutting down gracefully...`, 'MonitorWorker');
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
