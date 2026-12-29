import type { EnvironmentType } from '@devpulse/shared-types';

export const API_KEY_PREFIX = 'dp_live_';

export const DEFAULT_ENVIRONMENTS: ReadonlyArray<{
  name: string;
  slug: string;
  type: EnvironmentType;
}> = [
  { name: 'Development', slug: 'development', type: 'DEVELOPMENT' },
  { name: 'Staging', slug: 'staging', type: 'STAGING' },
  { name: 'Production', slug: 'production', type: 'PRODUCTION' },
];

export const QUEUE_NAMES = {
  UPTIME_CHECKS: 'uptime-checks',
  TELEMETRY_INGEST: 'telemetry-ingest',
  NOTIFICATIONS: 'notifications',
} as const;

export const MONITOR_DEFAULTS = {
  MIN_INTERVAL_SECONDS: 30,
  DEFAULT_INTERVAL_SECONDS: 60,
  MAX_INTERVAL_SECONDS: 3600,
  MIN_TIMEOUT_MS: 1000,
  DEFAULT_TIMEOUT_MS: 5000,
  MAX_TIMEOUT_MS: 30000,
  DEFAULT_EXPECTED_STATUS: 200,
  DEFAULT_FAILURE_THRESHOLD: 3,
} as const;

export const HTTP_HEADERS = {
  API_KEY: 'x-devpulse-api-key',
  WORKSPACE_ID: 'x-workspace-id',
} as const;
