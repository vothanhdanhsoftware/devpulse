import type { HealthCheckResponse } from '@devpulse/shared-types';

export class HealthMapper {
  static toHealthCheckResponse(isDbUp: boolean): HealthCheckResponse {
    return {
      status: isDbUp ? 'ok' : 'degraded',
      service: 'devpulse-api',
      database: isDbUp ? 'up' : 'down',
      timestamp: new Date().toISOString(),
    };
  }
}
