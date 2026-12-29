import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MonitorWorkerFeatureModule } from './monitor/monitor-worker.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    PrismaModule,
    MonitorWorkerFeatureModule,
  ],
})
export class MonitorWorkerModule {}
