import { Module } from '@nestjs/common';
import { TelemetryWorkerRepository } from './telemetry-worker.repository';
import { TelemetryWorkerService } from './telemetry-worker.service';

@Module({
  providers: [TelemetryWorkerRepository, TelemetryWorkerService],
})
export class TelemetryWorkerFeatureModule {}
