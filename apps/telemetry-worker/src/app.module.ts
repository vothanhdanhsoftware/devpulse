import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { TelemetryWorkerFeatureModule } from './telemetry/telemetry-worker.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    PrismaModule,
    TelemetryWorkerFeatureModule,
  ],
})
export class TelemetryWorkerModule {}
