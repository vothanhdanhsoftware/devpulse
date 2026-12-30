import { Injectable } from '@nestjs/common';
import type { HealthCheckResponse } from '@devpulse/shared-types';
import { HealthMapper } from './health.mapper';
import { HealthRepository } from './health.repository';

@Injectable()
export class HealthService {
  constructor(private readonly healthRepository: HealthRepository) {}

  async check(): Promise<HealthCheckResponse> {
    const isDbUp = await this.healthRepository.pingDatabase();
    return HealthMapper.toHealthCheckResponse(isDbUp);
  }
}
