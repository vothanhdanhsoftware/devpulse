import type { EnvironmentType, ErrorGroupStatus } from '@devpulse/shared-types';

export interface TelemetryHourlyAggregateRow {
  hour: Date;
  requestCount: bigint;
  errorCount: bigint;
  durationSum: bigint;
}

export interface HttpRouteAggregateRow {
  method: string;
  route: string;
  requestCount: bigint;
  errorCount: bigint;
  avgDurationMs: number;
  p95DurationMs: number;
}

export interface TelemetryOverviewRaw {
  hourlyBuckets: TelemetryHourlyAggregateRow[];
  topRoutes: HttpRouteAggregateRow[];
  openErrorGroups: number;
}

export interface ErrorGroupRecord {
  id: string;
  projectId: string;
  environmentId: string;
  fingerprint: string;
  name: string;
  message: string;
  stack: string | null;
  route: string | null;
  method: string | null;
  statusCode: number | null;
  status: ErrorGroupStatus;
  occurrenceCount: number;
  firstSeenAt: Date;
  lastSeenAt: Date;
  resolvedAt: Date | null;
  project: {
    name: string;
  };
  environment: {
    name: string;
    type: EnvironmentType;
  };
}
