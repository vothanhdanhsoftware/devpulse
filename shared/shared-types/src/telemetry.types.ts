import type { EnvironmentType } from './project.types';

export type ErrorGroupStatus = 'OPEN' | 'RESOLVED' | 'IGNORED';

export interface IngestHttpMetricPayload {
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
  recordedAt?: string;
}

export interface IngestErrorPayload {
  name: string;
  message: string;
  stack?: string;
  route?: string;
  method?: string;
  statusCode?: number;
  occurredAt?: string;
}

export interface TelemetryIngestJobData {
  workspaceId: string;
  projectId: string;
  environmentId: string;
  metrics: IngestHttpMetricPayload[];
  errors: IngestErrorPayload[];
  receivedAt: string;
}

export interface HttpRouteMetricSummary {
  method: string;
  route: string;
  requestCount: number;
  errorCount: number;
  errorRatePct: number;
  avgDurationMs: number;
  p95DurationMs: number;
}

export interface TelemetryHourlyPoint {
  hour: string;
  requestCount: number;
  errorCount: number;
  avgDurationMs: number;
}

export interface TelemetryOverview {
  totalRequests24h: number;
  totalErrors24h: number;
  errorRatePct: number;
  avgDurationMs: number;
  openErrorGroups: number;
  hourlyPoints: TelemetryHourlyPoint[];
  topRoutes: HttpRouteMetricSummary[];
}

export interface ErrorGroupItem {
  id: string;
  projectId: string;
  projectName: string;
  environmentId: string;
  environmentName: string;
  environmentType: EnvironmentType;
  fingerprint: string;
  name: string;
  message: string;
  stack: string | null;
  route: string | null;
  method: string | null;
  statusCode: number | null;
  status: ErrorGroupStatus;
  occurrenceCount: number;
  firstSeenAt: string;
  lastSeenAt: string;
  resolvedAt: string | null;
}

export interface TelemetryQueryParams {
  projectId?: string;
  environmentId?: string;
}

export interface ListErrorGroupsQueryParams {
  projectId?: string;
  environmentId?: string;
  status?: ErrorGroupStatus;
  search?: string;
}
