import { Module } from '@nestjs/common';
import { IngestController } from './ingest.controller';
import { TelemetryController } from './telemetry.controller';
import { TelemetryQueueService } from './telemetry.queue';
import { TelemetryRepository } from './telemetry.repository';
import { TelemetryService } from './telemetry.service';

@Module({
  controllers: [IngestController, TelemetryController],
  providers: [TelemetryRepository, TelemetryQueueService, TelemetryService],
  exports: [TelemetryService],
})
export class TelemetryModule {}
