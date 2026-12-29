import { Module } from '@nestjs/common';
import { AlertController } from './alert.controller';
import { AlertRepository } from './alert.repository';
import { AlertService } from './alert.service';

@Module({
  controllers: [AlertController],
  providers: [AlertRepository, AlertService],
  exports: [AlertService, AlertRepository],
})
export class AlertModule {}
