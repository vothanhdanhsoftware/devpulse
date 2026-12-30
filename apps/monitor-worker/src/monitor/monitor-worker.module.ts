import { Module } from '@nestjs/common';
import { MonitorWorkerRepository } from './monitor-worker.repository';
import { NotificationWorkerService } from './notification-worker.service';
import { UptimeSchedulerService } from './uptime-scheduler.service';
import { UptimeWorkerService } from './uptime-worker.service';

@Module({
  providers: [
    MonitorWorkerRepository,
    NotificationWorkerService,
    UptimeSchedulerService,
    UptimeWorkerService,
  ],
})
export class MonitorWorkerFeatureModule {}
