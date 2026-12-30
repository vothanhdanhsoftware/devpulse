export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  service: string;
  database: 'up' | 'down';
  timestamp: string;
}
