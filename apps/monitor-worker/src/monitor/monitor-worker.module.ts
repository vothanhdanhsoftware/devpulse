import { Module } from '@nestjs/common';
import { MonitorWorkerRepository } from './monitor-worker.repository';
import { UptimeSchedulerService } from './uptime-scheduler.service';
import { UptimeWorkerService } from './uptime-worker.service';

@Module({
  providers: [MonitorWorkerRepository, UptimeSchedulerService, UptimeWorkerService],
})
export class MonitorWorkerFeatureModule {}
